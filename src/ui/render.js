// 渲染层：只读 state 生成 DOM，不直接修改数据。
import { getState, isClosedStatus, getReviewQueue, listProperties, listDistricts, findEstateProfile } from "../store/store.js";
import { escapeHtml, formatTime, formatPrice } from "./escape.js";
import { languageLabel } from "../services/language.js";
import { embedMapUrl, externalMapUrl, poiSearchUrl } from "../services/map.js";
import { costBreakdown } from "../services/pricing.js";

const $ = (id) => document.getElementById(id);

const STATUS_LABEL = { active: "在盘", reserved: "已预订", sold: "已售出", archived: "已归档" };

// 卡通治愈系头像：纯内联 SVG，不依赖外链图片，避免裂图；底色、发色、衣服与发型按姓名哈希取色。
const AVATAR_BG = ["#FFE8C7", "#D9F2E3", "#FBE0E6", "#DCEBFB", "#EDE3F7", "#FFF3C9"];
const AVATAR_SHIRT = ["#7FA88F", "#9DB7D6", "#D9A7B4", "#B9A6D6", "#E0B877", "#8FC7BC"];
const AVATAR_HAIR = ["#6B4A3A", "#8A5A3B", "#4A372E", "#7A5230"];
const SKIN = "#F9DEC6";
const CHEEK = "#F6AE9D";
const INK = "#3A2E28";

function hashName(name) {
  let h = 0;
  for (const c of String(name || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

// 脑后发型：丸子头 / 长发 / 侧分短发 / 齐耳短发
function hairBack(style, hair) {
  if (style === 2) return `<circle cx="32" cy="16" r="7" fill="${hair}"/>`;
  if (style === 3) return `<path d="M17 39 Q15 22 18 20 L46 20 Q49 22 47 39 L45 49 L42 49 Q42 36 42 34 L22 34 Q22 36 22 49 L19 49 Z" fill="${hair}"/>`;
  if (style === 1) return `<path d="M18 34 Q17 22 22 20 L42 20 Q47 22 46 34 L44 30 Q40 25 32 25 Q24 25 20 30 Z" fill="${hair}"/>`;
  return "";
}

function fringeFor(style, hair) {
  if (style === 1) return `<path d="M19 34 Q19 21 32 21 Q45 21 45 34 Q38 24 29 26 Q23 28 19 34Z" fill="${hair}"/>`;
  return `<path d="M19 34 Q19 21 32 21 Q45 21 45 34 Q40 25 32 25 Q24 25 19 34Z" fill="${hair}"/>`;
}

function avatarHtml(name, sizeClass = "thread-avatar") {
  const h = hashName(name);
  const bg = AVATAR_BG[h % AVATAR_BG.length];
  const shirt = AVATAR_SHIRT[h % AVATAR_SHIRT.length];
  const hair = AVATAR_HAIR[h % AVATAR_HAIR.length];
  const style = h % 4;
  // 丸子头配蝴蝶结，增加治愈感
  const accessory = style === 2
    ? `<path d="M32 12.5 L26.5 9.5 L26.5 15.5 Z" fill="${CHEEK}"/><path d="M32 12.5 L37.5 9.5 L37.5 15.5 Z" fill="${CHEEK}"/><circle cx="32" cy="12.5" r="1.8" fill="${INK}"/>`
    : "";
  const svg = `<svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label="${escapeHtml(name || "客户")} 头像" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="32" fill="${bg}"/>
    <circle cx="32" cy="32" r="26.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="2"/>
    <path d="M14 61 Q16 48 32 48 Q48 48 50 61 Z" fill="${shirt}"/>
    ${hairBack(style, hair)}
    <circle cx="19.5" cy="38.5" r="2.8" fill="${SKIN}"/>
    <circle cx="44.5" cy="38.5" r="2.8" fill="${SKIN}"/>
    <circle cx="32" cy="37.5" r="15" fill="${SKIN}"/>
    ${fringeFor(style, hair)}
    <circle cx="26.5" cy="38" r="2.5" fill="${INK}"/>
    <circle cx="37.5" cy="38" r="2.5" fill="${INK}"/>
    <circle cx="27.4" cy="37.1" r="0.95" fill="#FFFFFF"/>
    <circle cx="38.4" cy="37.1" r="0.95" fill="#FFFFFF"/>
    <circle cx="22.8" cy="42.5" r="3.1" fill="${CHEEK}" opacity="0.5"/>
    <circle cx="41.2" cy="42.5" r="3.1" fill="${CHEEK}" opacity="0.5"/>
    <path d="M28.5 43.5 Q32 46.5 35.5 43.5" stroke="${INK}" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    ${accessory}
  </svg>`;
  return `<div class="${sizeClass} avatar-cartoon" title="${escapeHtml(name || "")}">${svg}</div>`;
}

export { avatarHtml };

export function renderAll() {
  renderThreadList();
  renderDialogue();
  renderProperties();
  renderEstate();
  renderAudit();
  renderReviewQueue();
}

function currentThread() {
  const { threads, activeThreadId } = getState();
  return threads.find(t => t.id === activeThreadId) || threads[0];
}

// ---------- 左侧会话列表 ----------

export function renderThreadList() {
  const { threads, filters, activeThreadId } = getState();
  document.querySelectorAll(".threads-filter span").forEach(span => {
    span.classList.toggle("active", span.dataset.filter === filters.thread);
  });
  const list = threads.filter(t => {
    if (filters.thread === "human") return t.status === "pendingHuman";
    if (filters.thread === "ai") return t.status !== "pendingHuman";
    return true;
  });

  $("threadContainer").innerHTML = list.map(t => {
    const last = t.messages[t.messages.length - 1];
    const preview = last ? last.text : "";
    const tag = t.status === "pendingHuman" ? '<span class="thread-badge-human">[待人工]</span>' : "";
    const dot = t.status === "pendingHuman" ? '<div class="thread-dot"></div>' : "";
    return `
      <div class="thread-item ${t.id === activeThreadId ? "active" : ""}" data-id="${t.id}" role="button" tabindex="0" aria-label="会话 ${escapeHtml(t.customerName)}">
        ${avatarHtml(t.customerName)}
        <div class="thread-content">
          <div class="thread-row1">
            <div><span class="thread-name">${escapeHtml(t.customerName)}</span>${tag}</div>
            <span class="thread-time">${formatTime(last?.timestamp)}</span>
          </div>
          <div class="thread-preview">${escapeHtml(preview)}</div>
        </div>
        ${dot}
      </div>`;
  }).join("");
}

// ---------- 中间对话流 ----------

function amenityGroupsHtml(groups, profile) {
  if (!Array.isArray(groups) || !groups.length) return "";
  return groups.map(g => {
    const poi = g.poiUrl || (profile ? poiSearchUrl(profile, g.key) : "");
    const link = poi ? `<a class="amenity-poi" href="${escapeHtml(poi)}" target="_blank" rel="noopener noreferrer">地图搜周边 ↗</a>` : "";
    return `
    <div class="amenity-group">
      <div class="amenity-label">${escapeHtml(g.label)} ${link}</div>
      <div class="amenity-items">${(g.items || []).map(i => `<span class="amenity-item">${escapeHtml(i)}</span>`).join("")}</div>
    </div>`;
  }).join("");
}

function mapFrameHtml(embed, link) {
  if (!embed) {
    return link ? `<a class="amenity-map" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">查看地图位置 ↗</a>` : "";
  }
  return `
    <div class="estate-map">
      <iframe src="${escapeHtml(embed)}" title="区域位置示意（区域中心近似坐标）" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-popups"></iframe>
      <div class="map-fallback">地图需联网加载；若未显示，可点下方链接在新窗口查看周边。</div>
      <a class="amenity-map" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">在大图中查看 / 检索周边 ↗</a>
    </div>`;
}

function pricingLinesHtml(p) {
  const c = costBreakdown(p);
  const lines = [c.rent, c.deposit, c.agencyFee, ...c.pending.map(x => `${x}：待确认`)];
  return `<div class="price-breakdown">${lines.map(x => `<div class="price-line">${escapeHtml(x)}</div>`).join("")}</div>`;
}

function propertyCardHtml(p) {
  if (!p) return "房源资料缺失";
  const area = p.areaSqft ? `${p.areaSqft}呎` : "面积待业主确认";
  const elevator = p.elevator ? ` · 电梯${escapeHtml(p.elevator)}` : "";
  return `${escapeHtml(p.district)} · ${escapeHtml(p.building)} ${escapeHtml(p.unit)}<br/>` +
    `${escapeHtml(p.roomType)} · ${formatPrice(p)} · ${area}${elevator}` +
    pricingLinesHtml(p);
}

function deliveryTag(m) {
  if (m.delivery === "failed") return '<div class="msg-badge fail">发送失败</div>';
  if (m.channel) return `<div class="msg-badge">已发至 ${escapeHtml(m.channel)}</div>`;
  return "";
}

function agentBubbleHtml(m) {
  const lines = [`<div>${escapeHtml(m.text)}</div>`];
  if (m.translatedText && m.translatedText !== m.text) {
    const note = m.translationFallback ? "（词库兜底，含待翻译片段）" : `已译为 ${languageLabel(m.targetLang)}`;
    lines.push(`<div class="msg-translation">${escapeHtml(note)}：${escapeHtml(m.translatedText)}</div>`);
  }
  if (Array.isArray(m.translationTerms) && m.translationTerms.length) {
    const chips = m.translationTerms
      .map(t => `<span class="term-chip">${escapeHtml(t.source)} → ${escapeHtml(t.target)}<em>${escapeHtml(t.category || "")}</em></span>`)
      .join("");
    lines.push(`<div class="msg-terms">术语命中：${chips}</div>`);
  }
  if (Array.isArray(m.translationIssues) && m.translationIssues.length) {
    lines.push(`<div class="msg-issues">⚠ ${m.translationIssues.map(escapeHtml).join("<br/>")}</div>`);
  }
  const badge = m.autoSent ? `<div class="msg-badge ai">AI 自动 · 待复盘</div>` : "";
  return `<div class="agent-bubble">${lines.join("")}${badge}${deliveryTag(m)}</div>`;
}

function messageBubble(t, m) {
  if (m.card?.type === "property") {
    const p = getState().properties.find(x => x.id === m.card.propertyId);
    const profile = m.card.estate ? findEstateProfile(m.card.estate) : null;
    const groups = m.card.amenitySummary || (profile?.amenities || []);
    const mapEmbed = m.card.mapEmbed || (profile ? embedMapUrl(profile) : "");
    const mapLink = m.card.mapLink || (profile ? externalMapUrl(profile) : "");
    const mapHtml = mapFrameHtml(mapEmbed, mapLink);
    const amenityHtml = Array.isArray(groups) && groups.length
      ? `<div class="prop-amenities"><div class="amenity-sub">周边配套 · ${escapeHtml(profile?.shortLabel || m.card.estate || p?.district || "")}</div>${mapHtml}<div class="amenity-group-list">${amenityGroupsHtml(groups, profile)}</div></div>`
      : "";
    return `
      <div class="chat-msg-row agent-row">
        ${avatarHtml("Jojo", "thread-avatar sm")}
        <div class="msg-card"><strong>已推送在盘物业</strong><br/>${propertyCardHtml(p)}${amenityHtml}${deliveryTag(m)}</div>
      </div>`;
  }
  if (m.card?.type === "estate") {
    const profile = findEstateProfile(m.card.estate);
    const detail = profile ? `综合 ${profile.overall} · 交通 ${profile.metrics.transport.score} · 采购 ${profile.metrics.shopping.score}` : "";
    const groups = m.card.amenitySummary || (profile?.amenities || []);
    const mapEmbed = m.card.mapEmbed || (profile ? embedMapUrl(profile) : "");
    const mapLink = m.card.mapLink || (profile ? externalMapUrl(profile) : "");
    const mapHtml = mapFrameHtml(mapEmbed, mapLink);
    return `
      <div class="chat-msg-row agent-row">
        ${avatarHtml("Jojo", "thread-avatar sm")}
        <div class="msg-card"><strong>已推送「${escapeHtml(m.card.estate)}」周边画像、地图与生活配套</strong><br/>${escapeHtml(detail)}${mapHtml}<div class="amenity-group-list">${amenityGroupsHtml(groups, profile)}</div>${deliveryTag(m)}</div>
      </div>`;
  }
  const isVisitor = m.role === "visitor";
  return `
    <div class="chat-msg-row ${isVisitor ? "visitor-row" : "agent-row"}">
      ${avatarHtml(isVisitor ? t.customerName : "Jojo", "thread-avatar sm")}
      ${isVisitor
        ? `<div class="chat-bubble-visitor">${escapeHtml(m.text)}</div>`
        : agentBubbleHtml(m)}
    </div>`;
}

export function renderDialogue() {
  const t = currentThread();
  if (!t) return;

  $("curAvatar").innerHTML = avatarHtml(t.customerName, "cur-avatar");
  $("curNameText").textContent = t.customerName;
  $("curMetaText").textContent = `${t.budget} · ${languageLabel(t.language)}`;
  const last = t.messages[t.messages.length - 1];
  $("curTimeText").textContent = formatTime(last?.timestamp);

  const stream = $("dialogueStream");
  let html = t.messages.map(m => messageBubble(t, m)).join("");

  if (t.draft && !t.draft.sent) {
    const reasons = (t.draft.compliance?.reasons || []).map(r => `<li>${escapeHtml(r)}</li>`).join("");
    html += `
      <div class="eaa-card">
        <div class="eaa-card-content">
          <div class="eaa-card-title">待人工确认 · EAA 议价与物业核实</div>
          <ul class="eaa-card-list">
            <li>涉及议价与物业状况核实 (EAA红线)</li>
            <li>高风险行为：议价 / 落订签约 / 凶宅业权核查</li>
            ${reasons}
          </ul>
        </div>
      </div>
      <div class="chat-msg-row agent-row" id="pendingAgentRow">
        ${avatarHtml("Jojo", "thread-avatar sm")}
        <div class="agent-msg-box">
          <div class="agent-draft-text">${escapeHtml(t.draft.text)}</div>
          <button class="btn-confirm-send" data-action="confirm-send">确认并发送</button>
        </div>
      </div>`;
  }

  stream.innerHTML = html;
  stream.scrollTop = stream.scrollHeight;
}

// ---------- 右侧房源 ----------

export function renderProperties() {
  const { filters } = getState();
  const list = listProperties();

  document.querySelectorAll("[data-stock-tab]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.stockTab === filters.stock);
  });

  // 检索条件控件：地段选项来自全部房源；当前值与状态同步（不重建控件，避免输入丢焦点）
  const districtSel = $("searchDistrict");
  if (districtSel) {
    districtSel.innerHTML = `<option value="">全部地段</option>` +
      listDistricts().map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");
    districtSel.value = filters.search.district ?? "";
  }
  const kw = $("searchKeyword"); if (kw) kw.value = filters.search.keyword ?? "";
  const room = $("searchRoomType"); if (room) room.value = filters.search.roomType ?? "";
  const min = $("searchMinPrice"); if (min) min.value = filters.search.minPrice ?? "";
  const max = $("searchMaxPrice"); if (max) max.value = filters.search.maxPrice ?? "";
  const count = $("propCount"); if (count) count.textContent = `共 ${list.length} 套符合条件`;

  $("propertyList").innerHTML = list.map(p => {
    const closed = isClosedStatus(p.status);
    const area = p.areaSqft ? `${p.areaSqft}呎` : "面积待业主确认";
    const elevator = p.elevator ? ` · 电梯${escapeHtml(p.elevator)}` : "";
    const action = closed
      ? `<span class="prop-status-closed">${escapeHtml(STATUS_LABEL[p.status] || p.status)}</span>`
      : `<button class="prop-link-send" data-action="send-property" data-pid="${p.id}" aria-label="推送房源 ${escapeHtml(p.building)}">在盘 | 发送</button>`;
    return `
      <div class="prop-item ${closed ? "prop-closed" : ""}">
        <div class="prop-title">${escapeHtml(p.district)} · ${escapeHtml(p.building)}</div>
        <div class="prop-price">${formatPrice(p)} <span class="prop-badge">${escapeHtml(STATUS_LABEL[p.status] || p.status)}</span></div>
        <div class="prop-desc-line">
          <span>${escapeHtml(p.unit)} · ${escapeHtml(p.roomType)} · ${area}${elevator}</span>
          ${action}
        </div>
      </div>`;
  }).join("") || '<div class="prop-empty">暂无该状态房源</div>';
}

// ---------- 右侧区域画像 ----------

export function renderEstate() {
  const t = currentThread();
  const { properties, estates } = getState();
  let district = estates[0]?.district || "";
  if (t?.linkedPropertyIds.length) {
    const linked = properties.find(p => p.id === t.linkedPropertyIds[0]);
    if (linked) district = linked.district;
  }
  const profile = findEstateProfile(district);
  if (!profile) { $("estateProfile").innerHTML = ""; return; }

  const metric = (key, label) => {
    const m = profile.metrics[key] || { score: 0, detail: "资料待补" };
    return `
      <div class="metric-item">
        <div class="metric-row-text">
          <div class="metric-label-val">${label} <span>${m.score}</span></div>
          <div class="metric-detail">${escapeHtml(m.detail)}</div>
        </div>
        <div class="metric-bar-bg" style="width:${m.score * 20}%"></div>
      </div>`;
  };

  const draftTag = profile.draft ? '<span class="draft-tag">简版初稿 · 待校正</span>' : "";
  const mapHtml = mapFrameHtml(embedMapUrl(profile), externalMapUrl(profile));
  $("estateProfile").innerHTML = `
    <div class="estate-sub-title">${escapeHtml(profile.shortLabel || profile.district)} · 综合 ${profile.overall} ${draftTag}</div>
    ${mapHtml}
    <div class="metric-group">
      ${metric("transport", "交通通勤")}
      ${metric("education", "教育校网")}
      ${metric("shopping", "采购餐饮")}
      ${metric("leisure", "康体休闲")}
      ${metric("living", "居住氛围")}
    </div>
    <div class="amenity-group-list">${amenityGroupsHtml(profile.amenities, profile)}</div>`;
  $("estateProfile").dataset.estate = profile.district;
}

// ---------- 合规记录与复盘队列 ----------

export function renderAudit() {
  const { auditLog } = getState();
  const box = $("auditList");
  if (!box) return;
  box.innerHTML = auditLog.length
    ? auditLog.map(a => `
      <div>• ${formatTime(a.at)} [${escapeHtml(a.actor)}] ${escapeHtml(a.action)} · ${escapeHtml(a.note)}${a.targetId ? " · " + escapeHtml(a.targetId) : ""}</div>`).join("")
    : '<div>暂无合规记录</div>';
}

export function renderReviewQueue() {
  const box = $("reviewQueue");
  if (!box) return;
  const queue = getReviewQueue();
  if (!queue.length) {
    box.innerHTML = '<div class="prop-empty">暂无待复盘的自动回复</div>';
    return;
  }
  box.innerHTML = queue.map(q => `
    <div class="review-item">
      <div class="review-meta">${escapeHtml(q.threadName)} · ${q.message.source === "ai" ? "AI 自动回复" : "翻译兜底待复核"}</div>
      <div class="review-text">${escapeHtml(q.message.text)}</div>
      <div class="review-actions">
        <button data-action="review-ok" data-thread="${q.threadId}" data-msg="${q.message.id}">无误</button>
        <button data-action="review-flag" data-thread="${q.threadId}" data-msg="${q.message.id}">标记有误</button>
      </div>
    </div>`).join("");
}
