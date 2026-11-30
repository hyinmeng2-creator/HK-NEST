// 合规规则引擎：输入一条客户消息，输出风险等级、命中词条与对应 EAA 条款。
// 纯函数，不依赖浏览器，可直接被单元测试调用。

const REDLINE_RULES = [
  {
    id: "price-negotiation",
    keywords: ["平啲", "便宜点", "減價", "减价", "議價", "议价", "折讓", "还价", "還價", "杀价", "折扣", "優惠多少", "优惠多少"],
    clause: "议价须由持牌代理处理，AI 不得代为出价或还价"
  },
  {
    id: "deposit-signing",
    keywords: ["落訂", "落订", "落大訂", "落大订", "簽臨約", "签临约", "臨約", "临约", "簽約", "签约", "訂金", "订金", "租約", "租约", "簽署", "签署"],
    clause: "落订、签临约/租约属法律行为，须持牌人核实业权后跟进"
  },
  {
    id: "property-condition",
    keywords: ["乾唔乾淨", "干不干净", "凶宅", "命案", "漏水", "滲水", "渗水", "发霉", "潮濕", "潮湿", "樓齡"],
    clause: "物业状况须实地视察与查册核实，不得口头保证"
  },
  {
    id: "title-warranty",
    keywords: ["業權", "业权", "保證", "保证", "承諾", "承诺", "一定", "查冊", "查册", "實恆", "实名业权"],
    clause: "业权/产权承诺须以土地查册结果为准"
  }
];

export function assessMessage(text) {
  const normalized = (text || "").trim();
  const hits = REDLINE_RULES.flatMap(rule => {
    const matched = rule.keywords.filter(k => normalized.includes(k));
    return matched.map(keyword => ({ ruleId: rule.id, keyword, clause: rule.clause }));
  });

  return {
    riskLevel: hits.length ? "high" : "low",
    hits
  };
}

export const COMPLIANCE_TERMS = [
  { zh: "得房率", hk: "實用率", en: "Efficiency" },
  { zh: "押二付一", hk: "兩按一上", en: "2+1 Deposit" },
  { zh: "查册", hk: "土地查冊", en: "Land Search" }
];
