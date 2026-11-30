// 本地翻译兜底实现（无模型 key）。
// 翻译流程模拟 CAT 工具链路：术语库（TB）优先 → 已批准短语记忆（TM）→ 未匹配片段标注待译 → 译后质检（MQM-lite）。
// 仅覆盖租房咨询常见话术；未命中片段显式标注「待翻译」，不冒充已翻译。
// 接模型翻译后，把本模块替换为模型翻译适配器即可，返回结构保持不变。

import { detectLanguage } from "./language.js";
import { TERMBASE } from "../data/termbase.js";

// 已批准短语记忆（TM 条目）：中 → 英常见整句 / 短语。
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

const CJK_RUN = /[一-鿿][^a-zA-Z]*[一-鿿]?/g;

function translateZhToEn(text) {
  const matchedTerms = [];
  let out = text;

  // 1. 术语库优先：统一领域译法，记录命中术语与类别
  for (const t of TERMBASE) {
    const variant = out.includes(t.zhHant) ? t.zhHant : (out.includes(t.zh) ? t.zh : null);
    if (variant) {
      out = out.replaceAll(variant, t.en);
      if (!matchedTerms.some(m => m.target === t.en)) {
        matchedTerms.push({ source: variant, target: t.en, category: t.category, status: "term" });
      }
    }
  }

  // 2. 已批准短语记忆：整句 / 短语复用
  const phrases = [];
  for (const [zh, en] of ZH_EN) {
    if (out.includes(zh)) {
      out = out.replaceAll(zh, en);
      phrases.push({ source: zh, target: en, status: "phrase" });
    }
  }

  // 3. 残留中文片段 = 未匹配，标注待译，不冒充已翻译
  const leftover = out.match(CJK_RUN) || [];
  const unresolved = [...new Set(leftover)];
  const fallback = unresolved.length > 0;
  if (fallback) {
    out = out.replace(CJK_RUN, m => `【待翻译：${m}】`);
  }

  // 4. 译后质检（MQM-lite）：漏译 / 待译片段清单
  const issues = [];
  if (unresolved.length) {
    issues.push(`${unresolved.length} 段未匹配术语或短语，需译后编辑：${unresolved.join("、")}`);
  }

  const segments = [
    ...matchedTerms.map(m => ({ source: m.source, target: m.target, status: "term" })),
    ...phrases.map(p => ({ source: p.source, target: p.target, status: "phrase" })),
    ...unresolved.map(u => ({ source: u, target: "", status: "unresolved" }))
  ];

  return {
    text: out.trim(),
    translated: !fallback,
    fallback,
    matchedTerms,
    phrases,
    unresolved,
    segments,
    issues
  };
}

function translateEnToZh(text) {
  let out = text;
  for (const [zh, en] of ZH_EN) {
    if (out.toLowerCase().includes(en.toLowerCase())) out = out.replace(en, zh);
  }
  const leftover = (out.match(/[a-zA-Z]{4,}/g) || []).filter(w => !["WiFi"].includes(w));
  const fallback = leftover.length > 0;
  const issues = fallback ? [`${leftover.length} 个英文词未命中短语记忆，需译后编辑`] : [];
  return {
    text: out.trim(),
    translated: !fallback,
    fallback,
    matchedTerms: [],
    phrases: [],
    unresolved: leftover,
    segments: leftover.map(w => ({ source: w, target: "", status: "unresolved" })),
    issues
  };
}

/**
 * 翻译入口。
 * @returns {{ text, sourceLang, targetLang, translated, fallback, matchedTerms, phrases, unresolved, segments, issues }}
 */
export function translateText(text, targetLang) {
  const sourceLang = detectLanguage(text);
  if (sourceLang === targetLang) {
    return {
      text, sourceLang, targetLang, translated: false, fallback: false,
      matchedTerms: [], phrases: [], unresolved: [], segments: [], issues: []
    };
  }
  if (targetLang === "en") {
    return { ...translateZhToEn(text), sourceLang, targetLang };
  }
  return { ...translateEnToZh(text), sourceLang, targetLang };
}
