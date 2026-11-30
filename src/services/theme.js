// 主题管理：读取 / 切换 / 持久化界面配色。纯前端，localStorage 存偏好。
const THEME_KEY = "hk-nest-theme";

export const THEMES = [
  { id: "classic",  name: "沉稳内敛 · 墨绿黄铜", swatch: ["#1E3D34", "#B08544"] },
  { id: "luxury",   name: "时尚大气 · 藏青鎏金", swatch: ["#16324F", "#C9A24B"] },
  { id: "vibrant",  name: "年轻活泼 · 珊瑚青碧", swatch: ["#E8553A", "#1FA98E"] },
  { id: "bright",   name: "简约明亮 · 晴空蓝白", swatch: ["#2E86C1", "#F2A03D"] }
];

const VALID = new Set(THEMES.map(t => t.id));

// 旧版本主题键迁移：老用户 localStorage 里保存的旧 id 归一到新主题
const LEGACY = {
  forest: "classic",
  navy: "luxury",
  wine: "vibrant",
  slate: "bright"
};

function normalize(id) {
  if (VALID.has(id)) return id;
  if (LEGACY[id]) return LEGACY[id];
  return "classic";
}

export function getTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch { /* 隐私模式回退默认 */ }
  return normalize(saved);
}

export function setTheme(id) {
  const next = normalize(id);
  try { localStorage.setItem(THEME_KEY, next); } catch { /* 忽略持久化失败 */ }
  applyTheme(next);
}

export function applyTheme(id) {
  document.documentElement.dataset.theme = normalize(id);
}

// 页面早期调用：在渲染前把已存主题写到 <html>，避免闪烁。
export function initTheme() {
  applyTheme(getTheme());
}
