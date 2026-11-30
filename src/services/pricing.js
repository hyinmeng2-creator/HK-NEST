// 租房费用拆解：可估算项按香港常见惯例给出估算并明确标注；数据缺失的项一律标“待确认”，不编造。
// 押金按 2 个月租金、代理佣金按半个月租金为常见估算；实际以租约与业主为准。

export function costBreakdown(property) {
  const rent = property && property.price != null && !isNaN(Number(property.price)) ? Number(property.price) : null;
  const money = (n) => `HK$${n.toLocaleString("zh-HK")}`;

  return {
    rent: rent ? `${money(rent)}/月` : "月租待确认",
    deposit: rent ? `押金约 ${money(Math.round(rent * 2))}（2 个月，估算）` : "押金待确认",
    agencyFee: rent ? `代理佣金约 ${money(Math.round(rent * 0.5))}（半个月，估算）` : "佣金待确认",
    // 以下项源数据未提供，不臆测金额或规则
    pending: ["管理费 / 差饷", "水电 / 网络费", "宠物 / 吸烟 / 合租规则"]
  };
}
