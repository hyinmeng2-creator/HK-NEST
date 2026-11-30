// Mock 适配器：演示与测试用，返回内置种子数据与确定性回复，不访问任何外部服务。
// 所有端口方法签名与 ports.js 一致；接真实服务时在 real/index.js 实现同名方法即可替换。
import { assessMessage } from "../../compliance/rules.js";
import { translateText } from "../../services/translator.js";

function linkedProperty(thread, properties) {
  return properties.find(p => p.id === thread.linkedPropertyIds[0]);
}

function linkedEstate(property, estates) {
  if (!property || !estates) return null;
  return estates.find(e =>
    e.district.includes(property.district) ||
    property.district.includes(e.district.split("（")[0])
  ) || null;
}

function lastVisitorText(thread) {
  for (let i = thread.messages.length - 1; i >= 0; i--) {
    if (thread.messages[i].role === "visitor") return thread.messages[i].text || "";
  }
  return "";
}

function draftReply(thread, properties, estates) {
  const p = linkedProperty(thread, properties);
  const estate = linkedEstate(p, estates);
  const transport = estate?.metrics?.transport?.detail || "邻近港铁站，具体步行时间待核实";
  const areaZh = p?.areaSqft ? `${p.areaSqft}呎` : "面积待业主确认";
  const priceZh = p ? `HK$${Number(p.price).toLocaleString("zh-HK")}/月` : "";
  const areaEn = p?.areaSqft ? `${p.areaSqft} sq ft` : "size TBD";
  const priceEn = p ? `HK$${Number(p.price).toLocaleString("en-US")}/month` : "";
  const building = p ? `${p.district} ${p.building}` : "该单位";
  const asksTransport = /地鐵|地铁|mtr|metro|交通|點去|点去|搭車|搭车|怎樣去|怎么去/i.test(lastVisitorText(thread));

  if (thread.language === "en") {
    if (asksTransport) return `Hi, transport is convenient — ${transport}. The flat at ${building} is available, about ${areaEn} at ${priceEn}; viewing can be arranged anytime.`;
    return `Hi, the flat at ${building} is currently available, about ${areaEn} at ${priceEn}. Transport: ${transport}. Amenities are ready; viewing can be arranged anytime.`;
  }
  if (thread.language === "zh-Hant") {
    if (asksTransport) return `你好，交通方便——${transport}。${building}呢套目前在盤，約${areaZh}，月租${priceZh}，隨時可安排睇樓。`;
    return `你好，${building}呢套目前在盤，約${areaZh}，月租${priceZh}。交通：${transport}。配套資料已整理好，隨時可安排睇樓。`;
  }
  if (asksTransport) return `您好，交通方便——${transport}。${building} 这套目前在盘，约${areaZh}，月租${priceZh}，随时可安排看房。`;
  return `您好，${building} 这套目前在盘，约${areaZh}，月租${priceZh}。交通：${transport}。配套资料已整理好，随时可安排看房。`;
}

export const mockAdapters = {
  ai: {
    async draftReply(thread, properties, estates) {
      return { text: draftReply(thread, properties, estates), source: "ai" };
    }
  },

  compliance: {
    assess(text) {
      return assessMessage(text);
    }
  },

  translator: {
    translate(text, targetLang) {
      return translateText(text, targetLang);
    }
  },

  messaging: {
    // 演示环境：模拟发送成功并返回渠道回执；真实适配器在这里调用 WhatsApp / 28Hse 等渠道 API。
    async send(threadId, message) {
      return {
        ok: true,
        channel: "mock-whatsapp",
        sentAt: new Date().toISOString(),
        messageId: `mock-${threadId}-${Date.now()}`
      };
    },
    async receive() {
      return [];
    }
  },

  property: {
    // 演示环境为本地内存检索；真实房源 API 可改为异步返回同结构结果，入参 criteria 保持一致。
    search(criteria, properties) {
      const base = criteria || {};
      const c = { stock: base.stock, ...(base.search || {}) };
      const roomBucket = (rt) => {
        const s = String(rt || "").toLowerCase();
        if (/studio|開放式|开放式/.test(s)) return "studio";
        if (/2x1|兩房|两房|一房|1房|2房/.test(s)) return "two";
        return "suite";
      };
      const num = (v) => (v === "" || v == null || isNaN(Number(v))) ? null : Number(v);
      const min = num(c.minPrice), max = num(c.maxPrice);
      const keyword = String(c.keyword || "").trim().toLowerCase();

      return properties.filter(p => {
        if (c.stock === "active" && p.status !== "active") return false;
        if (c.stock === "closed" && !["reserved", "sold", "archived"].includes(p.status)) return false;
        if (c.district) {
          const d = String(p.district || "");
          const base = d.split("（")[0];
          if (!d.includes(c.district) && !base.includes(c.district)) return false;
        }
        if (min != null && Number(p.price) < min) return false;
        if (max != null && Number(p.price) > max) return false;
        if (c.roomType && roomBucket(p.roomType) !== c.roomType) return false;
        if (keyword) {
          const hay = [p.district, p.building, p.unit, p.roomType, p.amenities, p.highlights, p.target, p.transport]
            .map(x => String(x || "").toLowerCase()).join(" ");
          if (!hay.includes(keyword)) return false;
        }
        return true;
      });
    },
    getEstateProfile(district, estates) {
      return estates.find(e => e.district === district) || null;
    }
  }
};
