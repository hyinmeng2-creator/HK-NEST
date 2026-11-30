// Mock 适配器：演示与测试用，返回内置种子数据与确定性回复，不访问任何外部服务。
// 所有端口方法签名与 ports.js 一致；接真实服务时在 real/index.js 实现同名方法即可替换。
import { assessMessage } from "../../compliance/rules.js";
import { translateText } from "../../services/translator.js";

function linkedProperty(thread, properties) {
  return properties.find(p => p.id === thread.linkedPropertyIds[0]);
}

function draftReply(thread, properties) {
  const p = linkedProperty(thread, properties);
  const area = p?.areaSqft ? `${p.areaSqft}呎` : "面积待补";
  const price = p ? `HK$${Number(p.price).toLocaleString("zh-HK")}/月` : "";
  const building = p ? `${p.district} ${p.building}` : "该单位";

  switch (thread.language) {
    case "en":
      return `Hi, the flat at ${building} is currently available, about ${area} at ${price}. Amenities and transport info are ready; viewing can be arranged anytime.`;
    case "zh-Hant":
      return `你好，${building}呢套目前在盤，約${area}，月租${price}。配套同交通資料已整理好，隨時可安排睇樓。`;
    default:
      return `您好，${building}这套目前在盘，约${area}，月租${price}。配套和交通资料已整理好，随时可安排看房。`;
  }
}

export const mockAdapters = {
  ai: {
    async draftReply(thread, properties) {
      return { text: draftReply(thread, properties), source: "ai" };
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
    // 演示环境为本地内存检索；真实房源 API 可改为异步返回同结构结果。
    search(criteria, properties) {
      if (!criteria) return properties;
      if (criteria.stock === "active") return properties.filter(p => p.status === "active");
      if (criteria.stock === "closed") return properties.filter(p => ["reserved", "sold", "archived"].includes(p.status));
      return properties;
    },
    getEstateProfile(district, estates) {
      return estates.find(e => e.district === district) || null;
    }
  }
};
