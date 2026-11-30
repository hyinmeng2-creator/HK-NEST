// 地图与周边 POI 链接：MVP 阶段用 OpenStreetMap 无 key 嵌入与检索链接。
// 坐标为区域中心近似值（非楼盘精确坐标）；真实 POI、步行距离与坐标级标注留待 MapPort 适配器接入。

// 各配套分类在 OSM 检索时使用的英文关键词，便于命中学校 / 医院 / 商场 / 健身等条目。
const POI_QUERY = {
  transport: (name) => `MTR ${name} Hong Kong`,
  education: (name) => `school ${name} Hong Kong`,
  shopping: (name) => `shopping mall market ${name} Hong Kong`,
  leisure: (name) => `gym park ${name} Hong Kong`,
  dining: (name) => `restaurant ${name} Hong Kong`,
  medical: (name) => `hospital clinic ${name} Hong Kong`
};

const DLNG = 0.010;
const DLAT = 0.006;

function bboxOf(coords) {
  return [
    (coords.lng - DLNG).toFixed(5),
    (coords.lat - DLAT).toFixed(5),
    (coords.lng + DLNG).toFixed(5),
    (coords.lat + DLAT).toFixed(5)
  ];
}

// 嵌入式地图帧：以区域中心为标记点，周边小范围视野。
export function embedMapUrl(profile) {
  if (!profile?.coords) return "";
  const [w, s, e, n] = bboxOf(profile.coords);
  const marker = `${profile.coords.lat},${profile.coords.lng}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${w}%2C${s}%2C${e}%2C${n}&layer=mapnik&marker=${encodeURIComponent(marker)}`;
}

// 新标签页打开的区域地图链接。
export function externalMapUrl(profile) {
  if (!profile?.coords) {
    return `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${profile?.shortLabel || profile?.district}, Hong Kong`)}`;
  }
  return `https://www.openstreetmap.org/?mlat=${profile.coords.lat}&mlon=${profile.coords.lng}#map=15/${profile.coords.lat}/${profile.coords.lng}`;
}

// 某一配套分类的周边 POI 检索链接。
export function poiSearchUrl(profile, amenityKey) {
  const name = profile?.shortLabel || profile?.district || "";
  const query = POI_QUERY[amenityKey] ? POI_QUERY[amenityKey](name) : `${name} Hong Kong`;
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`;
}
