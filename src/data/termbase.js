// 地产租房领域受控术语库（Termbase, TB）。
// 每条术语包含简体/繁体写法、批准英译与类别；译文优先按术语库统一译法，保证跨消息术语一致。
// 接真实 CAT 工具 / 术语库 API 时，可把本模块替换为适配器，接口不变。

export const TERMBASE = [
  // 户型
  { zh: "套房", zhHant: "套房", en: "suite", category: "户型" },
  { zh: "开放式", zhHant: "開放式", en: "open-plan studio", category: "户型" },
  { zh: "两房", zhHant: "兩房", en: "two-bedroom", category: "户型" },
  // 面积 / 单位
  { zh: "呎", zhHant: "呎", en: "sq ft", category: "单位" },
  // 状态
  { zh: "在盘", zhHant: "在盤", en: "available", category: "状态" },
  { zh: "已预订", zhHant: "已預訂", en: "reserved", category: "状态" },
  // 动作
  { zh: "睇楼", zhHant: "睇樓", en: "viewing", category: "动作" },
  { zh: "看房", zhHant: "看房", en: "viewing", category: "动作" },
  { zh: "钥匙", zhHant: "鎖匙", en: "keys held", category: "动作" },
  // 费用
  { zh: "管理费", zhHant: "管理費", en: "management fee", category: "费用" },
  { zh: "差饷地租", zhHant: "差餉地租", en: "rates and government rent", category: "费用" },
  { zh: "水电", zhHant: "水電", en: "utilities", category: "费用" },
  // 配套 / 环境
  { zh: "拎包入住", zhHant: "拎包入住", en: "move-in ready", category: "配套" },
  { zh: "配套", zhHant: "配套", en: "amenities", category: "配套" },
  { zh: "交通", zhHant: "交通", en: "transport", category: "配套" },
  { zh: "采光", zhHant: "採光", en: "natural light", category: "配套" },
  // 法律 / 合规（术语仅供对照，相关话题一律转人工）
  { zh: "业权", zhHant: "業權", en: "title", category: "法律" },
  { zh: "议价", zhHant: "議價", en: "rent negotiation", category: "法律" },
  { zh: "落订", zhHant: "落訂", en: "pay deposit", category: "法律" },
  { zh: "临约", zhHant: "臨約", en: "provisional agreement", category: "法律" }
];

/** 按简体或繁体写法查找术语；返回术语条目或 null。 */
export function findTerm(text) {
  if (!text) return null;
  return TERMBASE.find(t => text.includes(t.zh) || text.includes(t.zhHant)) || null;
}
