// 主题管理：读取 / 切换 / 持久化界面配色。纯前端，localStorage 存偏好。
const THEME_KEY = "hk-nest-theme";

export const THEMES = [
  { id: "forest", name: "墨绿黄铜", swatch: ["#1E3D34", "#B08544"] },
  { id: "navy",   name: "深海商务蓝", swatch: ["#1F3A5F", "#3D7EA6"] },
  { id: "wine",   name: "沉稳酒红",   swatch: ["#5C2F2B", "#A9704F"] },
  { id: "slate",  name: "石墨极简灰", swatch: ["#2B333A", "#5F727B"] }
];

const VALID = new Set(THEMES.map(t => t.id));

export function getTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch { /* 隐私模式回退默认 */ }
  return VALID.has(saved) ? saved : "forest";
}

export function setTheme(id) {
  if (!VALID.has(id)) return;
  try { localStorage.setItem(THEME_KEY, id); } catch { /* 忽略持久化失败 */ }
  applyTheme(id);
}

export function applyTheme(id) {
  document.documentElement.dataset.theme = VALID.has(id) ? id : "forest";
}

// 页面早期调用：在渲染前把已存主题写到 <html>，避免闪烁。
export function initTheme() {
  applyTheme(getTheme());
}
