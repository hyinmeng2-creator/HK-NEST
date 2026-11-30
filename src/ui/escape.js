// HTML 转义：所有客户/同行输入插入页面前必须经过此函数，防止 XSS。

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit", hour12: false });
}

export function formatPrice(property) {
  if (property.price == null) return "价格待补";
  if (property.priceType === "sale") return "HK$" + (property.price / 10000) + "萬";
  return "HK$" + property.price.toLocaleString("zh-HK") + "/月";
}
