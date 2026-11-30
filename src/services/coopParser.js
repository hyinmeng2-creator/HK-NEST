// 同行群放盘短讯解析：把粘贴的短讯解析成结构化房源。
// 纯函数，解析失败返回明确原因，绝不产生"假成功"。

export function parseCoopListing(text) {
  const raw = (text || "").trim();
  if (!raw) {
    return { ok: false, error: "请先粘贴同行放盘短讯" };
  }

  const areaMatch = raw.match(/(?:實用|实用)\s*(\d+)\s*呎/) || raw.match(/(\d+)\s*呎/);
  const rentMatch = raw.match(/租\s*([\d,]+)/);
  const saleMatch = raw.match(/售\s*([\d,]+)\s*萬/);
  const estateMatch = raw.match(/^([^\s,，。]+)/);

  if (!areaMatch && !rentMatch && !saleMatch) {
    return { ok: false, error: "未能识别面积或价格，请检查短讯格式（示例：太古城 冠天閣 高層 兩房 實用592呎 租24000 有鎖匙）" };
  }

  const price = rentMatch
    ? Number(rentMatch[1].replace(/,/g, ""))
    : saleMatch
      ? Number(saleMatch[1].replace(/,/g, "")) * 10000
      : null;

  const estate = estateMatch ? estateMatch[1].slice(0, 12) : "未命名屋苑";
  const saleableArea = areaMatch ? Number(areaMatch[1]) : null;

  const property = {
    id: "p-coop-" + Date.now(),
    estate,
    district: estate,
    building: estate,
    unit: "",
    roomType: "同行录入",
    block: "",
    price,
    priceType: rentMatch ? "rent" : "sale",
    saleableArea,
    areaSqft: saleableArea,
    efficiency: null,
    elevator: "",
    amenities: "",
    transport: "",
    highlights: "",
    target: "",
    keys: /鎖匙|锁匙|有鎖|有锁/.test(raw),
    status: "active",
    source: "coop",
    listedAt: new Date().toISOString().slice(0, 10),
    note: raw,
    raw
  };

  return { ok: true, property };
}
