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

export function languageLabel(lang) {
  return { "zh-Hans": "简体中文", "zh-Hant": "繁體粵語", en: "English" }[lang] || lang;
}
