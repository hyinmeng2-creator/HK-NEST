// 种子数据：首次加载（或重置演示数据）时使用。
// 房源来自用户 Excel 导入（见 listings-real.js）；区域画像为简版初稿，待校正。
import { realListings } from "./listings-real.js";

export const seedProperties = realListings;

// 区域五维画像（简版初稿，draft: true 表示评分与描述待人工校正）
export const seedEstateProfiles = [
  {
    district: "铜锣湾（Causeway Bay）",
    shortLabel: "铜锣湾",
    overall: 4.5,
    draft: false, // 已改为 false，表示数据已完善
    coords: { lat: 22.2807, lng: 114.1859 },
    metrics: {
      transport: { score: 4.8, detail: "步行 3 分钟至铜锣湾站 (港岛线)，直达中环/金钟。" },
      education: { score: 4.1, detail: "传统名校网 (12校网/湾仔区)，邻近多间国际学校。" },
      shopping:  { score: 4.9, detail: "楼下即达时代广场、崇光百货 (SOGO)，生活购物极度便利。" },
      leisure:   { score: 4.2, detail: "步行 8 分钟至维多利亚公园，适合晨跑与周末休闲。" },
      living:    { score: 4.0, detail: "繁华核心，生活机能顶级，适合预算充足、追求极致便利的专业人士或家庭。" }
    },
    amenities: [
      { key: "transport", label: "地铁交通", items: ["港岛线铜锣湾站，步行约3分钟", "叮叮车及多条巴士线接驳", "邻近天后站"] },
      { key: "education", label: "学校 / 校网", items: ["邻近香港大学、理工大学巴士线", "区内补习与语言中心集中", "属 12 号校网（中小学）"] },
      { key: "shopping", label: "商场 / 街市", items: ["时代广场", "SOGO 崇光百货", "铜锣湾街市（渣甸坊一带）"] },
      { key: "leisure", label: "健身 / 休闲", items: ["维多利亚公园", "中央图书馆", "附近多间健身中心"] },
      { key: "dining", label: "餐饮", items: ["渣甸坊、骆克道茶餐厅与食肆", "连锁咖啡与快餐集中"] },
      { key: "medical", label: "医疗", items: ["律敦治医院", "轩尼诗道一带私家诊所"] }
    ]
  },
  {
    district: "旺角",
    shortLabel: "旺角",
    overall: 4.2,
    draft: false,
    coords: { lat: 22.3193, lng: 114.1694 },
    metrics: {
      transport: { score: 4.6, detail: "步行 2 分钟至旺角站 (荃湾线/观塘线) 或旺角东站 (东铁线)。" },
      education: { score: 4.0, detail: "31校网/32校网，资源丰富，邻近多间中小学。" },
      shopping:  { score: 4.7, detail: "朗豪坊、女人街、波鞋街环绕，年轻潮流文化中心。" },
      leisure:   { score: 3.9, detail: "邻近旺角大球场，社区氛围浓厚，街头美食众多。" },
      living:    { score: 3.8, detail: "极具活力与烟火气，交通四通八达，适合喜欢热闹、依赖公共交通的年轻租客。" }
    },
    amenities: [
      { key: "transport", label: "地铁交通", items: ["荃湾线 / 观塘线旺角站", "太子站接驳，巴士小巴密集"] },
      { key: "education", label: "学校 / 校网", items: ["邻近进修中心与补习社", "属 32 号校网"] },
      { key: "shopping", label: "商场 / 街市", items: ["朗豪坊", "花园街、通菜街（女人街）", "旺角街市、雅兰中心一带商铺"] },
      { key: "leisure", label: "健身 / 休闲", items: ["麦花臣场馆", "花园街球场", "区内健身室"] },
      { key: "dining", label: "餐饮", items: ["奶路臣街、西洋菜南街茶餐厅与小食", "连锁快餐与甜品店"] },
      { key: "medical", label: "医疗", items: ["广华医院", "弼街一带诊所"] }
    ]
  },
  {
    district: "太子",
    shortLabel: "太子",
    overall: 3.9,
    draft: false,
    coords: { lat: 22.3255, lng: 114.1669 },
    metrics: {
      transport: { score: 4.3, detail: "步行 5 分钟至太子站 (荃湾线/观塘线)，一线直达旺角/深水埗。" },
      education: { score: 3.9, detail: "31校网，传统名校集中地，教育资源极佳。" },
      shopping:  { score: 4.0, detail: "邻近花墟道、金鱼街，生活配套成熟，街市买菜方便。" },
      leisure:   { score: 3.8, detail: "邻近花墟公园，绿化环境较旺角核心区更佳。" },
      living:    { score: 3.7, detail: "兼具旺角的便利与相对宁静的居住环境，是注重教育与生活质素家庭的热门选择。" }
    },
    amenities: [
      { key: "transport", label: "地铁交通", items: ["荃湾线太子站", "步行接驳旺角站，巴士往来九龙各区"] },
      { key: "education", label: "学校 / 校网", items: ["补习与语言中心集中", "属 31 号校网"] },
      { key: "shopping", label: "商场 / 街市", items: ["花墟、太子道西商铺", "鸭寮街电器专区", "花墟街市、大南街市集"] },
      { key: "leisure", label: "健身 / 休闲", items: ["花墟公园", "区内健身室"] },
      { key: "dining", label: "餐饮", items: ["荔枝角道、奶路臣街食肆"] },
      { key: "medical", label: "医疗", items: ["广华医院", "太子道一带私家诊所"] }
    ]
  },
  {
    district: "尖沙咀",
    shortLabel: "尖沙咀",
    overall: 4.4,
    draft: false,
    coords: { lat: 22.2979, lng: 114.1729 },
    metrics: {
      transport: { score: 4.7, detail: "步行 3-5 分钟至尖沙咀站 (荃湾线) 或尖东站 (西铁线)。" },
      education: { score: 3.8, detail: "1校网，国际学校与优质私立学校林立。" },
      shopping:  { score: 4.9, detail: "海港城、K11 MUSEA、1881 Heritage，国际高端品牌集中地。" },
      leisure:   { score: 4.4, detail: "星光大道、维港夜景、香港文化博物馆，文娱设施世界级。" },
      living:    { score: 4.2, detail: "国际化都会地标，外语环境友好，适合外籍人士、高管及追求高品质生活的租客。" }
    },
    amenities: [
      { key: "transport", label: "地铁交通", items: ["荃湾线尖沙咀站", "屯马线柯士甸站", "邻近高铁西九龙站，过海巴士与小轮接驳"] },
      { key: "education", label: "学校 / 校网", items: ["邻近语言中心与院校分校", "留学生租住集中"] },
      { key: "shopping", label: "商场 / 街市", items: ["海港城", "柏丽购物大道、K11", "海防道街市、美丽华广场"] },
      { key: "leisure", label: "健身 / 休闲", items: ["尖东海滨长廊、星光大道", "海边步道与健身室"] },
      { key: "dining", label: "餐饮", items: ["广东道、诺士佛台、棉登径餐厅", "茶餐厅与国际美食选择多"] },
      { key: "medical", label: "医疗", items: ["伊利沙伯医院", "加拿分道一带诊所"] }
    ]
  }
];
export const seedThreads = [
  {
    id: "t1",
    customerName: "林小姐",
    language: "zh-Hans",
    budget: "HK$8,000/月",
    intent: "rent",
    status: "triaged",
    riskLevel: "low",
    linkedPropertyIds: ["r5"],
    messages: [
      { id: "m1-1", role: "visitor", text: "你好，旺角西洋菜南街那套 D 房还在吗？包不包水电和 WiFi？", timestamp: "2026-11-30T14:17:00+08:00", source: "mock" },
      { id: "m1-2", role: "agent", text: "您好林小姐，D 房目前在盘，房间配免费 WiFi，水电独立计费，有洗衣机和书台，随时可以安排看房。", timestamp: "2026-11-30T14:17:30+08:00", source: "ai" },
      { id: "m1-3", role: "visitor", text: "好的，这周末方便安排吗？", timestamp: "2026-11-30T14:18:05+08:00", source: "mock" }
    ],
    draft: null
  },
  {
    id: "t2",
    customerName: "陳先生",
    language: "zh-Hant",
    budget: "HK$10,000/月",
    intent: "rent",
    status: "triaged",
    riskLevel: "low",
    linkedPropertyIds: ["r9"],
    messages: [
      { id: "m2-1", role: "visitor", text: "Hi 想問下尖沙咀嘉芬大廈 A2 室 A 房，係咪 studio？有冇電梯？", timestamp: "2026-11-30T14:04:00+08:00", source: "mock" },
      { id: "m2-2", role: "agent", text: "你好陳生！嘉芬大廈 A2 室 A 房為 studio，實用約 170 呎，有匙可隨時預約睇樓。", timestamp: "2026-11-30T14:04:40+08:00", source: "ai" }
    ],
    draft: null
  },
  {
    id: "t3",
    customerName: "David Miller",
    language: "en",
    budget: "HK$9,800/mo",
    intent: "rent",
    status: "triaged",
    riskLevel: "low",
    linkedPropertyIds: ["r16"],
    messages: [
      { id: "m3-1", role: "visitor", text: "Hello, I'm looking for an open flat in Tsim Sha Tsui, close to the MTR.", timestamp: "2026-11-30T13:41:00+08:00", source: "mock" },
      { id: "m3-2", role: "agent", text: "Hi David! The flat at Ring Sea Building, Forest Road fits well. About 160 sq.ft, a short walk to Tsim Sha Tsui Station.", timestamp: "2026-11-30T13:41:35+08:00", source: "ai" }
    ],
    draft: null
  },
  {
    id: "t4",
    customerName: "張先生",
    language: "zh-Hant",
    budget: "HK$7,500/月",
    intent: "rent",
    status: "pendingHuman",
    riskLevel: "high",
    linkedPropertyIds: ["r6"],
    messages: [
      { id: "m4-1", role: "visitor", text: "花園街個間房有冇空間平啲？仲想問下間屋乾唔乾淨，如果OK我聽日直接落訂簽臨約！", timestamp: "2026-11-30T13:19:00+08:00", source: "mock" }
    ],
    draft: {
      text: "你好，多謝張生查詢！由於涉及議價、落訂簽臨約及物業狀況核實，按香港 EAA 條例，AI 嚴禁代為議價或作法律承諾。Jojo 現正為您人工跟進，我會幫您盡快核實單位狀況，並與您預約睇樓。",
      sent: false,
      compliance: {
        blocked: true,
        reasons: ["議價", "落訂/簽臨約", "物業狀況核實"],
        clause: "EAA 操守守则：议价、落订签约及业权核实须由持牌代理处理"
      }
    }
  },
  {
    id: "t5",
    customerName: "王小姐",
    language: "zh-Hans",
    budget: "HK$8,500/月",
    intent: "rent",
    status: "triaged",
    riskLevel: "low",
    linkedPropertyIds: ["r2"],
    messages: [
      { id: "m5-1", role: "visitor", text: "你好，西洋菜南街 A 房什么时候可以看房？家里有小朋友，想问下周边生活方便吗？", timestamp: "2026-11-30T12:58:00+08:00", source: "mock" },
      { id: "m5-2", role: "agent", text: "王小姐您好，A 房有钥匙，今天下午或明天均可安排；楼下食肆商铺密集，生活配套我一并发给您。", timestamp: "2026-11-30T12:58:40+08:00", source: "ai" }
    ],
    draft: null
  },
  {
    id: "t6",
    customerName: "何太太",
    language: "zh-Hant",
    budget: "HK$11,000/月",
    intent: "rent",
    status: "pendingHuman",
    riskLevel: "high",
    linkedPropertyIds: ["r14"],
    messages: [
      { id: "m6-1", role: "visitor", text: "呢間業權乾唔乾淨？有冇凶宅紀錄？業主可唔可以再減少少？我哋想盡快簽約。", timestamp: "2026-11-30T12:36:00+08:00", source: "mock" }
    ],
    draft: {
      text: "何太太您好！業權查冊、凶宅紀錄及議價均須由持牌代理核實後回覆，AI 不能代為作出業權或價格承諾。我會盡快完成資料核實，再由 Jojo 與您跟進。",
      sent: false,
      compliance: {
        blocked: true,
        reasons: ["業權核實", "凶宅查冊", "議價", "簽約"],
        clause: "EAA 操守守则：业权核查、凶宅纪录与议价须由持牌代理处理"
      }
    }
  },
  {
    id: "t7",
    customerName: "Emily Chen",
    language: "en",
    budget: "HK$7,000/mo",
    intent: "rent",
    status: "triaged",
    riskLevel: "low",
    linkedPropertyIds: ["r8"],
    messages: [
      { id: "m7-1", role: "visitor", text: "Hi, is the flat in Nathan Road pet-friendly? I have a small cat.", timestamp: "2026-11-30T11:52:00+08:00", source: "mock" },
      { id: "m7-2", role: "agent", text: "Hi Emily! I will confirm the pet policy with the landlord and get back to you shortly. The room is available for viewing this week.", timestamp: "2026-11-30T11:52:35+08:00", source: "ai" }
    ],
    draft: null
  },
  {
    id: "t8",
    customerName: "李先生",
    language: "zh-Hant",
    budget: "HK$11,000/月",
    intent: "rent",
    status: "sent",
    riskLevel: "low",
    linkedPropertyIds: ["r10"],
    messages: [
      { id: "m8-1", role: "visitor", text: "想了解嘉芬大廈 A2 室 C 房，有冇相睇同樓層資料？", timestamp: "2026-11-30T10:20:00+08:00", source: "mock" },
      { id: "m8-2", role: "agent", text: "李生您好，嘉芬大廈 A2 室 C 房資料及相簿已發送到您手機，配套與交通資料一併附上。", timestamp: "2026-11-30T10:21:10+08:00", source: "human" }
    ],
    draft: null
  }
];

// 初始审计记录：演示合规留痕面板在首次打开时即有历史记录可看。
export const seedAuditLog = [
  {
    id: "a-seed-1",
    at: "2026-11-30T13:19:42+08:00",
    actor: "system",
    action: "complianceBlock",
    targetId: "t4",
    before: { riskLevel: "low" },
    after: { riskLevel: "high", status: "pendingHuman" },
    note: "命中红线词：平啲、落訂、乾唔乾淨；触发 EAA 操守守则：议价与产权法律承诺必须转由持牌人跟进"
  },
  {
    id: "a-seed-2",
    at: "2026-11-30T12:36:20+08:00",
    actor: "system",
    action: "complianceBlock",
    targetId: "t6",
    before: { riskLevel: "low" },
    after: { riskLevel: "high", status: "pendingHuman" },
    note: "命中红线词：業權、凶宅、減價、簽約；须资料核实后由持牌代理回复"
  },
  {
    id: "a-seed-3",
    at: "2026-11-30T10:21:10+08:00",
    actor: "human",
    action: "pushProperty",
    targetId: "t8",
    before: { linked: 0 },
    after: { linked: 1 },
    note: "推送房源：尖沙咀 嘉芬大廈 A2 室 C 房"
  }
];
