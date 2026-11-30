// 渲染层：只读 state 生成 DOM，不直接修改数据。
import { getState, isClosedStatus, getReviewQueue, listProperties, listDistricts, findEstateProfile } from "../store/store.js";
import { escapeHtml, formatTime, formatPrice } from "./escape.js";
import { languageLabel } from "../services/language.js";
import { embedMapUrl, externalMapUrl, poiSearchUrl } from "../services/map.js";
import { costBreakdown } from "../services/pricing.js";

const $ = (id) => document.getElementById(id);

const STATUS_LABEL = { active: "在盘", reserved: "已预订", sold: "已售出", archived: "已归档" };

// 职场人物头像：纯内联扁平 SVG，不依赖外链图片，避免裂图；性别、发色、着装与底色按姓名哈希取值。
const AVATAR_BG = ["#EAF1FB", "#F3EAF7", "#E9F4EE", "#FBEFEA", "#FBEFF3", "#FFF6E3"];
const AVATAR_SHIRT = ["#3E5C76", "#6B7F5E", "#8A5A63", "#5C5470", "#B08544", "#3F7A72"];
const AVATAR_HAIR = ["#3B2D26", "#5A3E2E", "#2B2622", "#7A5230"];
const SKINS = ["#F6D7BC", "#F2C9A8", "#EAB98F", "#F8DFC8"];
const INK = "#2E2A28";

function hashName(name) {
  let h = 0;
  for (const c of String(name || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function avatarHtml(name, sizeClass = "thread-avatar") {
  const h = hashName(name);
  const bg = AVATAR_BG[h % AVATAR_BG.length];
  const shirt = AVATAR_SHIRT[h % AVATAR_SHIRT.length];
  const hair = AVATAR_HAIR[h % AVATAR_HAIR.length];
  const skin = SKINS[h % SKINS.length];
  const female = h % 2 === 0;
  const variant = Math.floor(h / 2) % 3;

  // 发型：女性 长发 / 丸子头 / 齐肩；男性 侧分 / 短发 / 微卷
  let hairTop = "", hairSide = "";
  if (female) {
    hairSide = `<path d="M20 38 Q18 22 32 20 Q46 22 44 38 L43 46 Q45 34 42 29 L22 29 Q19 34 21 46 Z" fill="${hair}"/>`;
    if (variant === 1) {
      hairTop = `<circle cx="32" cy="17" r="6.5" fill="${hair}"/>`;
      hairSide = `<path d="M21 36 Q20 23 32 21 Q44 23 43 36 L42 42 Q43 32 40 28 L24 28 Q21 32 22 42 Z" fill="${hair}"/>`;
    } else if (variant === 2) {
      hairSide = `<path d="M20 37 Q19 23 32 21 Q45 23 44 37 L43 44 Q44 33 41 28 L23 28 Q20 33 21 44 Z" fill="${hair}"/>`;
    }
  } else {
    hairSide = `<path d="M21 33 Q21 21 32 21 Q43 21 43 33 Q38 24 32 24 Q26 24 21 33Z" fill="${hair}"/>`;
    if (variant === 1) {
      hairSide = `<path d="M21 32 Q21 22 32 22 Q43 22 43 32 Q36 25 28 26 Q24 27 21 32Z" fill="${hair}"/>`;
    }
  }

  const svg = `<svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label="${escapeHtml(name || "客户")} 头像" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="32" fill="${bg}"/>
    <path d="M13 62 Q16 49 32 49 Q48 49 51 62 Z" fill="${shirt}"/>
    <path d="M28.5 49 L32 53 L35.5 49 Z" fill="#FFFFFF" opacity="0.85"/>
    ${hairTop}
    ${hairSide}
    <rect x="29.5" y="40" width="5" height="7" rx="2" fill="${skin}"/>
    <circle cx="21.5" cy="35" r="2.2" fill="${skin}"/>
    <circle cx="42.5" cy="35" r="2.2" fill="${skin}"/>
    <ellipse cx="32" cy="34.5" rx="10.5" ry="12" fill="${skin}"/>
    <path d="M25.5 31.5 L29 31" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M35 31 L38.5 31.5" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="27.5" cy="35.5" r="1.9" fill="${INK}"/>
    <circle cx="36.5" cy="35.5" r="1.9" fill="${INK}"/>
    <circle cx="28.2" cy="34.8" r="0.7" fill="#FFFFFF"/>
    <circle cx="37.2" cy="34.8" r="0.7" fill="#FFFFFF"/>
    <path d="M28.8 40.5 Q32 42.8 35.2 40.5" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  </svg>`;
  return `<div class="${sizeClass} avatar-cartoon" title="${escapeHtml(name || "")}">${svg}</div>`;
}

// 房源示意封面：纯内联 SVG 城市楼宇插画，按房源哈希取天空配色；真实照片待接入房源 API 后替换。
const COVER_SKY = [["#DCEBFB", "#B7D4EF"], ["#FBE0E6", "#F5C2CE"], ["#D9F2E3", "#B4E3CB"], ["#EDE3F7", "#D5C5EE"], ["#FFF3C9", "#F9DFA0"]];

function hashStr(s) {
  let h = 0;
  for (const c of String(s || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function propertyCoverHtml(p, cls = "prop-cover") {
  const h = hashStr(p?.id || p?.building || "x");
  const [sky1, sky2] = COVER_SKY[h % COVER_SKY.length];
  const tone = h % 3;
  const buildingCols = ["#8FA8BF", "#7E93A8", "#93A6B8"];
  const col = buildingCols[tone];
  const windows = [1, 2, 3, 4].map(r => [1, 2, 3].map(c =>
    `<rect x="${38 + c * 34}" y="${44 + r * 22}" width="12" height="9" rx="2" fill="#FFF6D8" opacity="${(h + r + c) % 3 === 0 ? 0.95 : 0.4}"/>`
  ).join("")).join("");
  const svg = `<svg viewBox="0 0 320 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="房源示意配图" xmlns="http://www.w3.org/2000/svg">
    <rect width="320" height="150" fill="${sky1}"/>
    <rect width="320" height="150" fill="${sky2}" opacity="0.45"/>
    <circle cx="266" cy="34" r="16" fill="#FFFFFF" opacity="0.8"/>
    <rect x="30" y="58" width="70" height="92" rx="4" fill="${col}" opacity="0.85"/>
    <rect x="118" y="34" width="86" height="116" rx="4" fill="${col}"/>
    <rect x="222" y="70" width="68" height="80" rx="4" fill="${col}" opacity="0.85"/>
    ${windows}
    <rect x="40" y="70" width="12" height="9" rx="2" fill="#FFF6D8" opacity="0.5"/>
    <rect x="40" y="94" width="12" height="9" rx="2" fill="#FFF6D8" opacity="0.8"/>
    <rect x="150" y="48" width="12" height="9" rx="2" fill="#FFF6D8" opacity="0.6"/>
    <rect x="172" y="72" width="12" height="9" rx="2" fill="#FFF6D8" opacity="0.9"/>
    <rect x="234" y="84" width="12" height="9" rx="2" fill="#FFF6D8" opacity="0.6"/>
  </svg>`;
  return `<div class="${cls}">${svg}<span class="cover-tag">示意配图 · 实景照片待补</span></div>`;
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
  const lines = [c.deposit, c.agencyFee, ...c.pending.map(x => `${x}：待确认`)];
  return `<div class="price-breakdown">${lines.map(x => `<div class="price-line">${escapeHtml(x)}</div>`).join("")}</div>`;
}

function propertyCardHtml(p) {
  if (!p) return "房源资料缺失";
  const area = p.areaSqft ? `${p.areaSqft}呎` : "待业主确认";
  const elevator = p.elevator ? `电梯${escapeHtml(p.elevator)}` : "电梯待确认";
  const amenityTags = p.amenities
    ? String(p.amenities).split(/[；;]/).map(s => s.trim()).filter(Boolean).slice(0, 4)
    : [];
  return `
    ${propertyCoverHtml(p)}
    <div class="prop-card-title">${escapeHtml(p.district)} · ${escapeHtml(p.building)}</div>
    <div class="meta-row"><b>单位</b> ${escapeHtml(p.unit)}</div>
    <div class="meta-row"><b>户型</b> ${escapeHtml(p.roomType)} · <b>面积</b> ${area} · ${elevator}</div>
    ${p.transport ? `<div class="meta-row"><b>交通</b> ${escapeHtml(p.transport)}</div>` : ""}
    ${amenityTags.length ? `<div class="amenity-items">${amenityTags.map(t => `<span class="amenity-item">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
    <div class="prop-price-lg">${formatPrice(p)}</div>
    ${p.highlights ? `<div class="meta-row prop-highlights">${escapeHtml(p.highlights)}</div>` : ""}
    ${pricingLinesHtml(p)}`;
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
        <div class="prop-listing">
          ${propertyCoverHtml(p, "prop-thumb")}
          <div class="prop-info">
            <div class="prop-title">${escapeHtml(p.district)} · ${escapeHtml(p.building)}</div>
            <div class="prop-price">${formatPrice(p)} <span class="prop-badge">${escapeHtml(STATUS_LABEL[p.status] || p.status)}</span></div>
            <div class="prop-desc-line"><span>${escapeHtml(p.unit)} · ${escapeHtml(p.roomType)} · ${area}${elevator}</span></div>
            <div class="prop-action">${action}</div>
          </div>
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
