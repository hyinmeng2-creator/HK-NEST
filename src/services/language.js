// 语言识别：轻量启发式判断，输出 zh-Hans / zh-Hant / en。
// 纯函数，可单测；接模型后可替换为模型语言识别。

const TRAD_CHARS = ["係", "咁", "嘅", "唔", "冇", "樓", "簽", "訂", "業", "權", "壓", "哋", "嘢", "睇", "盤", "廁", "廚", "間", "實", "呎"];

export function detectLanguage(text) {
  const t = (text || "").trim();
  const hasCJK = /[一-鿿]/.test(t);
  const hasLatin = /[a-zA-Z]/.test(t);

  if (hasLatin && !hasCJK) return "en";
  if (hasCJK) {
    return TRAD_CHARS.some(c => t.includes(c)) ? "zh-Hant" : "zh-Hans";
  }
  return "zh-Hans";
}

// 按字符占比判断主导语言：允许英文回复里夹带中文专有名词（屋苑/大厦名）不误判为中文。
export function detectDominantLanguage(text) {
  const t = text || "";
  const cjk = (t.match(/[一-鿿]/g) || []).length;
  const latin = (t.match(/[a-zA-Z]/g) || []).length;
  if (latin > cjk) return "en";
  return detectLanguage(t);
}

export function languageLabel(lang) {
  return { "zh-Hans": "简体中文", "zh-Hant": "繁體粵語", en: "English" }[lang] || lang;
}
