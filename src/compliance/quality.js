// 自动回复发送前质检：拦截空回复、承诺性表述、语言不一致等问题。
// 纯函数，可单测；不通过时消息不得自动发出，转人工跟进。

import { detectDominantLanguage } from "../services/language.js";

const PROMISE_WORDS = [
  "保证", "一定", "必升值", "保值", "肯定升", "承诺",
  "guarantee", "definitely", "must rise", "promise"
];

export function checkAutoReply(reply, thread) {
  const reasons = [];
  const text = (reply || "").trim();

  if (!text) reasons.push("空回复");

  const lower = text.toLowerCase();
  if (PROMISE_WORDS.some(w => lower.includes(w.toLowerCase()))) {
    reasons.push("含承诺性表述，须人工核实");
  }

  if (thread?.language) {
    const replyLang = detectDominantLanguage(text);
    const family = (l) => (l && l.startsWith("zh") ? "zh" : l);
    if (family(replyLang) !== family(thread.language)) {
      reasons.push(`回复语言（${replyLang}）与客户语言（${thread.language}）不一致`);
    }
  }

  return { pass: reasons.length === 0, reasons };
}
