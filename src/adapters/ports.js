// 端口定义：约定外部接口的方法签名。
// 业务代码只依赖这里的接口；接真实模型/房源/消息渠道时，实现同名方法即可替换。

export const AiPort = {
  /** 根据会话、关联房源与区域画像生成三语草稿 */
  async draftReply(thread, properties, estates) { throw new Error("AiPort 未实现"); }
};

export const MessagingPort = {
  /** 把消息发送到外部渠道（WhatsApp / 28Hse / House730） */
  async send(threadId, message) { throw new Error("MessagingPort 未实现"); },
  /** 拉取访客新消息 */
  async receive() { throw new Error("MessagingPort 未实现"); }
};

export const PropertyPort = {
  /** 按条件检索在盘房源 */
  async search(criteria) { throw new Error("PropertyPort 未实现"); },
  /** 取屋苑五维画像 */
  async getEstateProfile(estate) { throw new Error("PropertyPort 未实现"); }
};

export const CompliancePort = {
  /** 风险分级：返回 { riskLevel, hits } */
  assess(text) { throw new Error("CompliancePort 未实现"); }
};

export const TranslatorPort = {
  /** 按目标语言翻译；返回 { text, sourceLang, targetLang, translated, fallback } */
  translate(text, targetLang) { throw new Error("TranslatorPort 未实现"); }
};
