// 真实适配器预留位置：后续接入模型 API / 房源 API / 消息渠道时实现同名方法。
// 方法签名见 src/adapters/ports.js；业务代码不直接引用本文件。

export const realAdapters = {
  ai: {
    async draftReply() { throw new Error("真实模型 API 尚未接入"); }
    // 签名：draftReply(thread, properties, estates)，见 ports.js
  },
  messaging: {
    async send() { throw new Error("真实消息渠道尚未接入"); },
    async receive() { throw new Error("真实消息渠道尚未接入"); }
  },
  property: {
    // 签名：search(criteria, localProperties)；criteria = { stock, keyword, district, minPrice, maxPrice, roomType }
    // 接真实房源 API（28Hse / House730 / 内部盘源库）时，把条件映射为接口查询参数，返回同结构房源数组。
    async search() { throw new Error("真实房源 API 尚未接入"); },
    async getEstateProfile() { throw new Error("真实房源 API 尚未接入"); }
  },
  compliance: {
    assess() { throw new Error("真实合规服务尚未接入"); }
  },
  translator: {
    translate() { throw new Error("真实翻译 API 尚未接入"); }
  }
};
