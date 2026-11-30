// 唯一状态容器：所有数据变更必须经过这里的 action 函数。
// UI 不允许直接改 state；每个 action 都会生成审计记录并通知订阅者刷新。
// 外部能力（合规分级 / 翻译 / 消息渠道 / 房源检索 / AI 草稿）一律经适配器端口调用，业务代码不直接耦合具体实现。

import { seedThreads, seedProperties, seedEstateProfiles, seedAuditLog } from "../data/seed.js";
import { checkAutoReply } from "../compliance/quality.js";
import { detectLanguage } from "../services/language.js";
import { parseCoopListing } from "../services/coopParser.js";
import { embedMapUrl, externalMapUrl, poiSearchUrl } from "../services/map.js";
import { getAdapters } from "../config.js";

let state = null;
let persist = null;
const listeners = [];

// 状态结构版本：schema 变更时递增；旧版本本地存档直接作废回种子数据，避免字段缺失出现 undefined。
const STATE_VERSION = 2;

function freshState() {
  return {
    version: STATE_VERSION,
    threads: structuredClone(seedThreads),
    properties: structuredClone(seedProperties),
    estates: structuredClone(seedEstateProfiles),
    activeThreadId: "t4",
    filters: {
      thread: "all", stock: "active", // thread: all / ai / human；stock: active / closed / all
      search: { keyword: "", district: "", minPrice: "", maxPrice: "", roomType: "" } // 房源检索：关键词 / 地段 / 租金区间 / 户型
    },
    auditLog: structuredClone(seedAuditLog)
  };
}

// 读取本地存档：版本不符或缺关键数组则回种子数据；同版本也补齐检索条件空字段，防止 undefined 进控件。
function loadState(loaded) {
  const base = freshState();
  if (!loaded || loaded.version !== STATE_VERSION || !Array.isArray(loaded.threads) || !Array.isArray(loaded.properties)) {
    return base;
  }
  const search = { ...base.filters.search, ...(loaded.filters?.search || {}) };
  for (const k of Object.keys(search)) if (search[k] == null) search[k] = "";
  return {
    ...base,
    ...loaded,
    filters: {
      thread: loaded.filters?.thread || "all",
      stock: loaded.filters?.stock || "active",
      search
    }
  };
}

export function initStore(persistAdapter) {
  persist = persistAdapter;
  state = loadState(persist ? persist.load() : null);
  emit();
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.push(fn);
}

function emit() {
  listeners.forEach(fn => fn(state));
}

function persistSave() {
  if (persist) persist.save(state);
}

function findThread(threadId) {
  return state.threads.find(t => t.id === threadId) || null;
}

function nextId(prefix) {
  return prefix + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
}

function commit(action, targetId, before, after, note, actor = "agent") {
  state.auditLog.push({
    id: nextId("a"),
    at: new Date().toISOString(),
    actor,
    action,
    targetId: targetId || null,
    before: before ?? null,
    after: after ?? null,
    note: note || ""
  });
  persistSave();
  emit();
}

/** 发送回执：经消息渠道适配器发出，记录渠道与时间；失败不阻断留痕，标记 failed。 */
async function deliver(threadId, message) {
  try {
    const receipt = await getAdapters().messaging.send(threadId, message);
    if (receipt && receipt.ok !== false) {
      message.channel = receipt.channel || "mock";
      message.sentAt = receipt.sentAt || message.timestamp;
      message.delivery = "sent";
    } else {
      message.delivery = "failed";
      message.deliveryError = receipt?.error || "渠道返回失败";
    }
  } catch (e) {
    message.delivery = "failed";
    message.deliveryError = String(e?.message || e);
  }
  return message;
}

// ---------- 视图筛选 ----------

export function selectThread(threadId) {
  if (!state.threads.some(t => t.id === threadId)) return;
  state.activeThreadId = threadId;
  persistSave();
  emit();
}

export function setThreadFilter(type) {
  state.filters.thread = type;
  persistSave();
  emit();
}

export function setStockFilter(mode) {
  if (!["active", "closed", "all"].includes(mode)) return;
  state.filters.stock = mode;
  persistSave();
  emit();
}

export function isClosedStatus(status) {
  return ["reserved", "sold", "archived"].includes(status);
}

/** 更新房源检索条件（地段 / 价位 / 户型 / 关键词）；条件经 PropertyPort 适配器匹配。 */
export function setSearchCriteria(partial) {
  const next = { ...state.filters.search, ...partial };
  for (const k of Object.keys(next)) if (next[k] == null) next[k] = "";
  state.filters.search = next;
  persistSave();
  emit();
}

export function resetSearch() {
  state.filters.search = { keyword: "", district: "", minPrice: "", maxPrice: "", roomType: "" };
  persistSave();
  emit();
}

// ---------- 经适配器读取数据 ----------

export function listProperties() {
  return getAdapters().property.search(state.filters, state.properties) || state.properties;
}

/** 客户端公开浏览：只返回在盘房源，按传入条件检索，不改动工作台筛选状态。 */
export function searchPublicProperties(criteria = {}) {
  return getAdapters().property.search({ stock: "active", search: criteria }, state.properties) || [];
}

/** 检索可用地段（下拉选项来源），不随当前筛选结果收窄。 */
export function listDistricts() {
  return [...new Set(state.properties.map(p => p.district))];
}

export function findEstateProfile(district) {
  return getAdapters().property.getEstateProfile(district, state.estates);
}

// 按地段宽松匹配画像（房源地段可能是简称，画像可能带英文别名）。
function resolveProfile(district) {
  if (!district) return null;
  const exact = state.estates.find(e => e.district === district);
  if (exact) return exact;
  return state.estates.find(e =>
    e.district.includes(district) || district.includes(e.district.split("（")[0])
  ) || null;
}

// 生成某画像的配套摘要（六类，每类最多 3 条 + POI 检索链接），供房源卡片随附备注。
function amenitySummaryOf(profile) {
  return (profile.amenities || []).map(a => ({
    key: a.key,
    label: a.label,
    items: (a.items || []).slice(0, 3),
    poiUrl: poiSearchUrl(profile, a.key)
  }));
}

// ---------- 消息动作 ----------

export async function sendAgentMessage(threadId, text, source = "human") {
  const trimmed = (text || "").trim();
  if (!trimmed) return { ok: false, error: "消息不能为空" };
  const thread = findThread(threadId);
  if (!thread) return { ok: false, error: "会话不存在" };
  const adapter = getAdapters();

  // 人工回复：按客户语言经翻译适配器出本地词库译文；未命中片段标注待翻译
  const targetLang = thread.language || detectLanguage(trimmed);
  const translation = adapter.translator.translate(trimmed, targetLang);

  const message = {
    id: nextId("m"),
    role: "agent",
    text: trimmed,
    translatedText: translation.text,
    sourceLang: translation.sourceLang,
    targetLang,
    translationFallback: translation.fallback,
    translationTerms: translation.matchedTerms || [],
    translationIssues: translation.issues || [],
    translationUnresolved: translation.unresolved || [],
    timestamp: new Date().toISOString(),
    source,
    // 词库兜底未覆盖完整时，进入复盘队列建议人工复核
    reviewStatus: translation.fallback ? "pending" : "none"
  };
  const before = { count: thread.messages.length };
  thread.messages.push(message);
  await deliver(threadId, message);

  const note = translation.fallback
    ? "人工回复；词库未完全覆盖，含待翻译片段，建议复核"
    : "人工回复消息";
  commit("sendAgentMessage", threadId, before,
    { count: thread.messages.length, targetLang, delivery: message.delivery }, note);
  return { ok: true, message };
}

export async function confirmSend(threadId) {
  const thread = findThread(threadId);
  if (!thread) return { ok: false, error: "会话不存在" };
  if (!thread.draft || thread.draft.sent) {
    return { ok: false, error: "没有待确认的草稿，或该草稿已发送" };
  }

  const message = {
    id: nextId("m"),
    role: "agent",
    text: thread.draft.text,
    timestamp: new Date().toISOString(),
    source: "human",
    compliance: thread.draft.compliance || null,
    reviewStatus: "none"
  };
  const before = { status: thread.status, messageCount: thread.messages.length };

  thread.messages.push(message);
  await deliver(threadId, message);
  thread.draft.sent = true;
  thread.status = "sent";

  commit("confirmSend", threadId, before,
    { status: thread.status, messageCount: thread.messages.length, delivery: message.delivery },
    "人工确认发送合规答复");
  return { ok: true, message };
}

/**
 * 访客入站消息：语言识别 → 合规分级（经适配器）。
 * 低风险：AI 生成对应语言回复，过质检后自动发出，进入待复盘队列；
 * 高风险：拦截转人工，不自动回复。
 */
export async function receiveVisitorMessage(threadId, text) {
  const trimmed = (text || "").trim();
  if (!trimmed) return { ok: false, error: "消息不能为空" };
  const thread = findThread(threadId);
  if (!thread) return { ok: false, error: "会话不存在" };
  const adapter = getAdapters();

  thread.language = detectLanguage(trimmed);
  const assessment = adapter.compliance.assess(trimmed);

  const visitorMessage = {
    id: nextId("m"),
    role: "visitor",
    text: trimmed,
    language: thread.language,
    timestamp: new Date().toISOString(),
    source: "mock",
    compliance: assessment.riskLevel === "high"
      ? { blocked: true, reasons: assessment.hits.map(h => h.keyword), clause: assessment.hits.map(h => h.clause).join("; ") }
      : null
  };
  thread.messages.push(visitorMessage);

  if (assessment.riskLevel === "high") {
    thread.riskLevel = "high";
    thread.status = "pendingHuman";
    commit("complianceBlock", threadId, { riskLevel: "low" },
      { riskLevel: "high", status: "pendingHuman" },
      "命中红线词：" + assessment.hits.map(h => h.keyword).join("、"), "system");
    return { ok: true, message: visitorMessage, assessment, reply: null };
  }

  // 已升级人工的会话：后续留言不再由 AI 自动回复，留在人工队列跟进
  if (thread.status === "pendingHuman") {
    commit("humanHold", threadId, { status: thread.status }, { status: "pendingHuman" },
      "会话已转人工，后续留言由持牌代理跟进，AI 不自动回复", "system");
    return { ok: true, message: visitorMessage, assessment, reply: null, held: true };
  }

  // 低风险：调用 AI 适配器生成草稿，发送前过质检
  const draft = await adapter.ai.draftReply(thread, state.properties, state.estates);
  const check = checkAutoReply(draft.text, thread);

  if (!check.pass) {
    thread.status = "pendingHuman";
    commit("autoReplyBlocked", threadId, null,
      { reasons: check.reasons }, "自动回复质检未通过，转人工：" + check.reasons.join("、"), "system");
    return { ok: true, message: visitorMessage, assessment, blocked: check.reasons, reply: null };
  }

  const reply = {
    id: nextId("m"),
    role: "agent",
    text: draft.text,
    language: thread.language,
    timestamp: new Date().toISOString(),
    source: "ai",
    autoSent: true,
    reviewStatus: "pending"
  };
  thread.messages.push(reply);
  await deliver(threadId, reply);

  commit("autoReply", threadId, null,
    { messageCount: thread.messages.length, reviewStatus: "pending", delivery: reply.delivery },
    "AI 自动回复（待复盘）", "ai");
  return { ok: true, message: visitorMessage, assessment, reply };
}

/** 复盘队列：代理对自动回复（及翻译兜底的人工回复）标记「无误 / 有误」。 */
export function flagMessage(threadId, messageId, reviewStatus) {
  const thread = findThread(threadId);
  if (!thread) return { ok: false, error: "会话不存在" };
  const message = thread.messages.find(m => m.id === messageId);
  if (!message) return { ok: false, error: "消息不存在" };
  if (!["pending", "ok", "flagged"].includes(reviewStatus)) return { ok: false, error: "无效复盘状态" };

  const before = message.reviewStatus;
  message.reviewStatus = reviewStatus;
  commit("reviewFeedback", threadId, { reviewStatus: before }, { reviewStatus },
    reviewStatus === "flagged" ? "自动回复被标记有误" : "自动回复复核无误", "agent");
  return { ok: true, message };
}

export function getReviewQueue() {
  const queue = [];
  state.threads.forEach(t => {
    t.messages.forEach(m => {
      if (m.reviewStatus === "pending") queue.push({ threadId: t.id, threadName: t.customerName, message: m });
    });
  });
  return queue;
}

// ---------- 房源动作 ----------

export async function pushProperty(threadId, propertyId) {
  const thread = findThread(threadId);
  if (!thread) return { ok: false, error: "会话不存在" };
  const property = state.properties.find(p => p.id === propertyId);
  if (!property) return { ok: false, error: "房源不存在" };
  if (isClosedStatus(property.status)) {
    return { ok: false, error: `该房源已${property.status === "reserved" ? "预订" : "租出/售出"}，不可推送给客户` };
  }

  if (!thread.linkedPropertyIds.includes(propertyId)) {
    thread.linkedPropertyIds.push(propertyId);
  }

  // 房源卡片自动附带所在区域的周边配套备注与地图入口，无需再单独推送画像。
  const profile = resolveProfile(property.district);
  const estateCard = profile ? {
    estate: profile.district,
    amenitySummary: amenitySummaryOf(profile),
    mapEmbed: embedMapUrl(profile),
    mapLink: externalMapUrl(profile)
  } : {};

  const message = {
    id: nextId("m"),
    role: "agent",
    text: `已推送在盘物业：${property.district} ${property.building}`,
    timestamp: new Date().toISOString(),
    source: "human",
    card: { type: "property", propertyId, ...estateCard },
    reviewStatus: "none"
  };
  thread.messages.push(message);
  await deliver(threadId, message);

  commit("pushProperty", threadId, { linked: thread.linkedPropertyIds.length - 1 },
    { linked: thread.linkedPropertyIds.length, delivery: message.delivery }, `推送房源：${property.district} ${property.building}`);
  return { ok: true, message };
}

export async function pushEstateProfile(threadId, districtName) {
  const thread = findThread(threadId);
  if (!thread) return { ok: false, error: "会话不存在" };
  const profile = findEstateProfile(districtName);
  if (!profile) return { ok: false, error: "区域画像不存在" };

  const amenitySummary = (profile.amenities || []).map(a => ({
    key: a.key,
    label: a.label,
    items: (a.items || []).slice(0, 3),
    poiUrl: poiSearchUrl(profile, a.key)
  }));
  // 地图为区域中心近似坐标的 OSM 嵌入；真实楼盘坐标、POI 详情与步行距离留待 MapPort 适配器接入
  const mapEmbed = embedMapUrl(profile);
  const mapLink = externalMapUrl(profile);

  const message = {
    id: nextId("m"),
    role: "agent",
    text: `已推送「${districtName}」周边画像、地图与生活配套`,
    timestamp: new Date().toISOString(),
    source: "human",
    card: { type: "estate", estate: districtName, amenitySummary, mapEmbed, mapLink },
    reviewStatus: "none"
  };
  thread.messages.push(message);
  await deliver(threadId, message);

  commit("pushEstateProfile", threadId, null, { estate: districtName, delivery: message.delivery }, `推送区域画像：${districtName}`);
  return { ok: true, message };
}

export function addPropertyFromCoop(text) {
  const parsed = parseCoopListing(text);
  if (!parsed.ok) {
    commit("addPropertyFromCoop", null, null, { error: parsed.error }, "同行短讯解析失败", "system");
    return parsed;
  }
  state.properties.push(parsed.property);
  commit("addPropertyFromCoop", parsed.property.id, null,
    { estate: parsed.property.estate, price: parsed.property.price }, "同行放盘录入房源库", "system");
  return { ok: true, property: parsed.property };
}

// ---------- 其他 ----------

export function resetDemoData() {
  if (persist) persist.clear();
  state = freshState();
  persistSave();
  emit();
}

// 测试专用：重置到种子数据并清空日志
export function _resetForTest() {
  state = freshState();
  emit();
}
