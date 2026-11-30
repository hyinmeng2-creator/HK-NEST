// 本地双语词库翻译（无模型 key 时的兜底实现）。
// 仅覆盖租房咨询常见话术；词库未命中的片段会标注「待翻译」，便于报告中说明边界。
// 接模型后，把本模块替换为模型翻译适配器即可，调用接口不变。

import { detectLanguage } from "./language.js";

// 常见租房话术对照（中 → 英）
const ZH_EN = [
  ["你好", "Hello"],
  ["您好", "Hello"],
  ["请问这套还在吗", "Hi, is this flat still available?"],
  ["包不包管理费", "Does the rent include management fee?"],
  ["包管理费及差饷", "Management fee and rates are included"],
  ["有钥匙", "Keys are held"],
  ["随时可以安排看房", "Viewing can be arranged anytime"],
  ["随时可安排看房", "Viewing can be arranged anytime"],
  ["这周末方便安排吗", "Is this weekend okay for a viewing?"],
  ["配套和交通资料已整理", "Amenities and transport info are ready"],
  ["配套同交通資料已整理好", "Amenities and transport info are ready"],
  ["谢谢", "Thank you"],
  ["好的", "Sure"],
  ["欢迎预约看房", "Viewing is welcome by appointment"],
  ["拎包入住", "Move-in ready"],
  ["免费WiFi", "Free WiFi"],
  ["水电独立计费", "Utilities billed separately"]
];

function translateZhToEn(text) {
  let out = text;
  let hitAny = false;
  for (const [zh, en] of ZH_EN) {
    if (out.includes(zh)) {
      out = out.replaceAll(zh, en);
      hitAny = true;
    }
  }
  // 残留未翻译的中文片段，显式标注，不冒充已翻译
  const leftover = out.match(/[一-鿿][^a-zA-Z]*[一-鿿]?/g);
  const fallback = !!leftover;
  if (fallback) {
    out = out.replace(/[一-鿿][^a-zA-Z]*[一-鿿]?/g, m => `【待翻译：${m}】`);
  }
  return { text: out.trim(), translated: hitAny || !fallback, fallback };
}

function translateEnToZh(text) {
  // 兜底阶段仅做常见短语回填，其余保留原文并标注
  let out = text;
  for (const [zh, en] of ZH_EN) {
    if (out.toLowerCase().includes(en.toLowerCase())) out = out.replace(en, zh);
  }
  const fallback = /[a-zA-Z]{4,}/.test(out);
  return { text: out.trim(), translated: !fallback, fallback };
}

/**
 * 翻译入口。
 * @returns {{ text: string, sourceLang: string, targetLang: string, translated: boolean, fallback: boolean }}
 */
export function translateText(text, targetLang) {
  const sourceLang = detectLanguage(text);
  if (sourceLang === targetLang) {
    return { text, sourceLang, targetLang, translated: false, fallback: false };
  }
  if (targetLang === "en") {
    const r = translateZhToEn(text);
    return { ...r, sourceLang, targetLang };
  }
  const r = translateEnToZh(text);
  return { ...r, sourceLang, targetLang };
}
