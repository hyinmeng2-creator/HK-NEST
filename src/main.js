// 入口：初始化 store、绑定界面事件、订阅刷新。
import { initStore, subscribe, getState, selectThread, setThreadFilter, setStockFilter,
  setSearchCriteria, resetSearch,
  sendAgentMessage, confirmSend, pushProperty, pushEstateProfile, addPropertyFromCoop,
  flagMessage, resetDemoData } from "./store/store.js";
import { createPersistAdapter } from "./persist/localStorage.js";
import { renderAll } from "./ui/render.js";
import { COMPLIANCE_TERMS } from "./compliance/rules.js";
import { initTheme, THEMES, getTheme, setTheme } from "./services/theme.js";
import { PROMPT_CHIPS } from "./data/prompts.js";

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const toast = $("toast");
  toast.textContent = msg;
  toast.style.display = "block";
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { toast.style.display = "none"; }, 2200);
}

function openModal(id) { $(id).classList.add("open"); }
function closeModal(id) { $(id).classList.remove("open"); }

// ---------- 主题配色 ----------

function renderThemePicker() {
  const box = $("themePicker");
  const current = getTheme();
  box.innerHTML = THEMES.map(t => `
    <button type="button" class="theme-swatch ${t.id === current ? "active" : ""}"
      data-theme="${t.id}" title="${t.name}" aria-label="切换到${t.name}"
      style="background: conic-gradient(${t.swatch[0]} 50%, ${t.swatch[1]} 50%);"></button>
  `).join("");
  box.querySelectorAll(".theme-swatch").forEach(btn => {
    btn.addEventListener("click", () => {
      setTheme(btn.dataset.theme);
      renderThemePicker();
    });
  });
}

// ---------- 事件绑定 ----------

function bindEvents() {
  // 会话列表（事件委托，支持键盘回车选中）
  $("threadContainer").addEventListener("click", (e) => {
    const item = e.target.closest(".thread-item");
    if (item) selectThread(item.dataset.id);
  });
  $("threadContainer").addEventListener("keydown", (e) => {
    const item = e.target.closest(".thread-item");
    if (item && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selectThread(item.dataset.id); }
  });

  // 会话筛选 tab
  document.querySelectorAll(".threads-filter span").forEach(span => {
    span.addEventListener("click", () => {
      document.querySelectorAll(".threads-filter span").forEach(s => s.classList.remove("active"));
      span.classList.add("active");
      setThreadFilter(span.dataset.filter);
    });
  });

  // 房源状态筛选：在盘 / 已租已售 / 全部
  document.querySelectorAll("[data-stock-tab]").forEach(btn => {
    btn.addEventListener("click", () => setStockFilter(btn.dataset.stockTab));
  });

  // 房源检索：关键词 / 地段 / 户型 / 租金区间；条件经 PropertyPort 适配器匹配
  const kwInput = $("searchKeyword");
  if (kwInput) kwInput.addEventListener("input", () => setSearchCriteria({ keyword: kwInput.value }));
  const districtSel = $("searchDistrict");
  if (districtSel) districtSel.addEventListener("change", e => setSearchCriteria({ district: e.target.value }));
  const roomSel = $("searchRoomType");
  if (roomSel) roomSel.addEventListener("change", e => setSearchCriteria({ roomType: e.target.value }));
  const minInput = $("searchMinPrice");
  if (minInput) minInput.addEventListener("input", e => setSearchCriteria({ minPrice: e.target.value }));
  const maxInput = $("searchMaxPrice");
  if (maxInput) maxInput.addEventListener("input", e => setSearchCriteria({ maxPrice: e.target.value }));
  const resetSearchBtn = $("btnResetSearch");
  if (resetSearchBtn) resetSearchBtn.addEventListener("click", resetSearch);

  // 对话流内按钮（确认发送 / 推送房源）
  $("dialogueStream").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn || btn.disabled) return;
    const { activeThreadId } = getState();
    if (btn.dataset.action === "confirm-send") {
      btn.disabled = true;
      const res = await confirmSend(activeThreadId);
      btn.disabled = false;
      showToast(res.ok ? "合规答复已同步发送至客户渠道" : res.error);
    }
  });

  // 复盘队列：标记自动回复无误 / 有误
  $("reviewQueue").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action^='review-']");
    if (!btn) return;
    const status = btn.dataset.action === "review-ok" ? "ok" : "flagged";
    const res = flagMessage(btn.dataset.thread, btn.dataset.msg, status);
    showToast(res.ok ? (status === "ok" ? "已标记复核无误" : "已标记有误，需人工跟进") : res.error);
  });

  // 房源列表按钮（事件委托）
  $("propertyList").addEventListener("click", async (e) => {
    const btn = e.target.closest('[data-action="send-property"]');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    const res = await pushProperty(getState().activeThreadId, btn.dataset.pid);
    btn.disabled = false;
    showToast(res.ok ? "已向客户发送房源详情" : res.error);
  });

  // 屋苑画像发送
  $("sendEstateBtn").addEventListener("click", async () => {
    const estate = $("estateProfile").dataset.estate;
    const res = await pushEstateProfile(getState().activeThreadId, estate);
    showToast(res.ok ? "周边画像与生活配套已发送给客户" : res.error);
  });

  // 底部输入框（发送期间禁用，防止重复提交）
  const input = $("agentInput");
  let sending = false;
  const send = async () => {
    if (sending) return;
    sending = true;
    const res = await sendAgentMessage(getState().activeThreadId, input.value);
    sending = false;
    if (res.ok) { input.value = ""; showToast("消息已发送"); }
    else showToast(res.error);
  };
  $("btnSend").addEventListener("click", send);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });

  // 行家群录盘
  $("btnParseCoop").addEventListener("click", () => {
    const res = addPropertyFromCoop($("coopText").value);
    if (res.ok) {
      $("coopText").value = "";
      closeModal("coopModal");
      showToast(`已提取房源「${res.property.estate}」并入库至在盘`);
    } else {
      showToast(res.error);
    }
  });

  // 顶部导航
  $("btnGuide").addEventListener("click", () => openModal("guideModal"));
  $("btnCoop").addEventListener("click", () => openModal("coopModal"));
  $("btnCompliance").addEventListener("click", () => openModal("complianceModal"));
  $("btnVisitor").addEventListener("click", () => {
    openModal("visitorModal");
    $("visitorLink").value = `${location.origin}${location.pathname.replace("index.html", "")}visitor.html?thread=${getState().activeThreadId}`;
  });
  $("btnReset").addEventListener("click", () => {
    resetDemoData();
    showToast("演示数据已重置为初始种子数据");
  });

  // 弹窗关闭
  document.querySelectorAll(".modal-close-btn").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.closest(".modal-overlay").id));
  });
  document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
  });

  // 三语术语表填充
  $("termsList").innerHTML = COMPLIANCE_TERMS
    .map(t => `<div>${t.zh} ⇄ ${t.hk} (${t.en})</div>`).join("");

  // 三语高频咨询快捷气泡：点击把示例话术填入输入框，代理可编辑后再发送
  const chipsBox = $("promptChips");
  if (chipsBox) {
    chipsBox.innerHTML = PROMPT_CHIPS.map((c, i) =>
      `<button type="button" class="prompt-chip" data-chip="${i}"><span class="chip-lang">${c.label}</span>${c.text}</button>`
    ).join("");
    chipsBox.addEventListener("click", (e) => {
      const chip = e.target.closest(".prompt-chip");
      if (!chip) return;
      const c = PROMPT_CHIPS[Number(chip.dataset.chip)];
      if (!c) return;
      input.value = c.text;
      input.focus();
    });
  }
}

// ---------- 启动 ----------

initTheme();
initStore(createPersistAdapter("hk-nest-state-v1"));
subscribe(renderAll);
bindEvents();
renderThemePicker();
renderAll();

// 首次打开自动弹出演示指引；之后可从顶部「演示指引」再次查看
const GUIDE_FLAG = "hk-nest-guide-seen";
let guideSeen = false;
try { guideSeen = localStorage.getItem(GUIDE_FLAG); } catch { /* 忽略 */ }
if (!guideSeen) {
  openModal("guideModal");
  try { localStorage.setItem(GUIDE_FLAG, "1"); } catch { /* 忽略 */ }
}
