const STORAGE_KEY = "life-receipt-2026-state";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const categories = [
  { id: "sleep", icon: "☾", jp: "睡眠", en: "SLEEP", color: "#5d8ff1", max: 80 },
  { id: "work", icon: "▣", jp: "仕事", en: "WORK", color: "#4e80dc", max: 80 },
  { id: "walking", icon: "⌁", jp: "歩く", en: "WALKING", color: "#a4d83d", max: 40 },
  { id: "friends", icon: "♁", jp: "友達", en: "FRIENDS", color: "#95cc45", max: 40 },
  { id: "creating", icon: "✎", jp: "創作する", en: "CREATING", color: "#7fb63a", max: 40 },
  { id: "scrolling", icon: "▯", jp: "スクロール", en: "SCROLLING", color: "#6aa4ff", max: 50 },
  { id: "recovering", icon: "✚", jp: "回復する", en: "RECOVERING", color: "#6d9a3d", max: 40 },
  { id: "overthinking", icon: "◎", jp: "考えすぎ", en: "OVERTHINKING", color: "#78a8ee", max: 40 },
  { id: "cafe", icon: "☕", jp: "おうちカフェ", en: "CAFE-AT-HOME", color: "#a4d83d", max: 30 },
  { id: "joy", icon: "☺", jp: "よろこび", en: "JOY", color: "#bee64c", max: 30 },
];

const defaults = {
  weekStart: "2026-05-18",
  tone: "real",
  theme: "filter",
  caption:
    "今週の人生レシート🧾\n\nよく眠って、よく考えて、少しずつ進んだ1週間。\n来週も、ちゃんと自分でいよう。\n\n#人生レシート2026 #LifeReceipt2026\n#今週のふりかえり",
  tagNonce: 0,
  hours: {
    sleep: 56,
    work: 42,
    walking: 11,
    friends: 8,
    creating: 7,
    scrolling: 18,
    recovering: 12,
    overthinking: 9,
    cafe: 3,
    joy: 2,
  },
};

const themeMeta = {
  filter: {
    name: "2016 FILTER",
    accent: "#c9ff2f",
    blue: "#5d8ff1",
    paper: "#fbfaf6",
    caption: "#111111",
    shadow: "rgba(16, 17, 20, 0.14)",
  },
  glitch: {
    name: "GLITCHY GLAM",
    accent: "#c9ff2f",
    blue: "#ff4fd6",
    paper: "#f8f9f4",
    caption: "#111111",
    shadow: "rgba(255, 79, 214, 0.18)",
  },
  poet: {
    name: "POETCORE",
    accent: "#d9e2ff",
    blue: "#303c4e",
    paper: "#fffef8",
    caption: "#111111",
    shadow: "rgba(48, 60, 78, 0.14)",
  },
  tea: {
    name: "REALI-TEA",
    accent: "#c9ff2f",
    blue: "#6d8f38",
    paper: "#fffdf7",
    caption: "#111111",
    shadow: "rgba(109, 143, 56, 0.16)",
  },
};

const realTags = [
  ["ねむい", "がんばりすぎ", "創作したい", "人といたい", "カフェ命", "考えすぎ注意"],
  ["回復優先", "生活を立て直す", "少し進んだ", "現実にいる", "散歩が効く", "睡眠は正義"],
  ["つくる週", "会う週", "淡々とえらい", "余白ほしい", "暮らしの証拠", "ちゃんといた"],
];

const unseriousTags = [
  ["睡眠株式会社", "脳内会議多め", "スクロール税", "カフェで救済", "気合いは別料金", "えらい領収済"],
  ["考えすぎ課金", "よろこび少額決済", "回復ポイント還元", "歩いたので勝ち", "人生の明細", "来週に期待"],
  ["余白どこ", "ローカル魂", "自分運用中", "謎に生存", "月曜を許す", "ちゃんと人間"],
];

let state = loadState();

const els = {
  shell: document.querySelector(".app-shell"),
  categoryList: document.querySelector("#categoryList"),
  totalHoursLabel: document.querySelector("#totalHoursLabel"),
  weekLabel: document.querySelector("#weekLabel"),
  dateRangeLabel: document.querySelector("#dateRangeLabel"),
  receiptWeek: document.querySelector("#receiptWeek"),
  receiptPeriod: document.querySelector("#receiptPeriod"),
  receiptTotal: document.querySelector("#receiptTotal"),
  receiptSummary: document.querySelector("#receiptSummary"),
  receiptItems: document.querySelector("#receiptItems"),
  subtotalValue: document.querySelector("#subtotalValue"),
  taxValue: document.querySelector("#taxValue"),
  creditValue: document.querySelector("#creditValue"),
  adjustedTotal: document.querySelector("#adjustedTotal"),
  receiptCaption: document.querySelector("#receiptCaption"),
  donutChart: document.querySelector("#donutChart"),
  ratioList: document.querySelector("#ratioList"),
  tagList: document.querySelector("#tagList"),
  shareCaption: document.querySelector("#shareCaption"),
  captionCount: document.querySelector("#captionCount"),
  saveIndicator: document.querySelector("#saveIndicator"),
  toast: document.querySelector("#toast"),
  canvas: document.querySelector("#exportCanvas"),
};

renderCategoryControls();
bindEvents();
render();

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!stored || typeof stored !== "object") {
      return structuredClone(defaults);
    }

    return {
      ...structuredClone(defaults),
      ...stored,
      hours: { ...defaults.hours, ...(stored.hours || {}) },
    };
  } catch {
    return structuredClone(defaults);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  els.saveIndicator.textContent = "SAVED";
  window.clearTimeout(saveState.timer);
  saveState.timer = window.setTimeout(() => {
    els.saveIndicator.textContent = "AUTO SAVE";
  }, 900);
}

function renderCategoryControls() {
  els.categoryList.innerHTML = categories
    .map((category) => {
      const value = state.hours[category.id];
      return `
        <div class="category-row" data-category="${category.id}">
          <div class="category-icon" aria-hidden="true">${category.icon}</div>
          <div class="category-name">
            <strong>${category.jp}</strong>
            <span>${category.en}</span>
          </div>
          <input
            class="range-input"
            type="range"
            min="0"
            max="${category.max}"
            step="1"
            value="${value}"
            aria-label="${category.jp}の時間"
          >
          <div class="stepper">
            <button type="button" data-step="-1" aria-label="${category.jp}を1時間減らす">−</button>
            <input type="number" min="0" max="${category.max}" step="1" value="${value}" aria-label="${category.jp}">
            <button type="button" data-step="1" aria-label="${category.jp}を1時間増やす">＋</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function bindEvents() {
  els.categoryList.addEventListener("input", (event) => {
    const row = event.target.closest(".category-row");
    if (!row) return;

    const category = categories.find((item) => item.id === row.dataset.category);
    const value = clamp(Number(event.target.value), 0, category.max);
    setCategoryValue(category.id, value);
  });

  els.categoryList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-step]");
    if (!button) return;

    const row = button.closest(".category-row");
    const category = categories.find((item) => item.id === row.dataset.category);
    const next = clamp(state.hours[category.id] + Number(button.dataset.step), 0, category.max);
    setCategoryValue(category.id, next);
  });

  document.querySelectorAll("[data-tone]").forEach((button) => {
    button.addEventListener("click", () => {
      state.tone = button.dataset.tone;
      render();
      saveState();
    });
  });

  document.querySelectorAll("[data-theme]").forEach((button) => {
    button.addEventListener("click", () => {
      state.theme = button.dataset.theme;
      render();
      saveState();
    });
  });

  document.querySelector("#prevWeek").addEventListener("click", () => shiftWeek(-1));
  document.querySelector("#nextWeek").addEventListener("click", () => shiftWeek(1));
  document.querySelector("#randomizeButton").addEventListener("click", randomizeWeek);
  document.querySelector("#resetButton").addEventListener("click", resetWeek);
  document.querySelector("#shuffleTagsButton").addEventListener("click", () => {
    state.tagNonce += 1;
    render();
    saveState();
  });

  els.shareCaption.addEventListener("input", () => {
    state.caption = els.shareCaption.value;
    render();
    saveState();
  });

  document.querySelector("#exportButton").addEventListener("click", downloadReceipt);
  document.querySelector("#copyButton").addEventListener("click", copyReceipt);
  document.querySelector("#shareButton").addEventListener("click", shareReceipt);
}

function setCategoryValue(id, value) {
  state.hours[id] = value;
  const row = els.categoryList.querySelector(`[data-category="${id}"]`);
  row.querySelector(".range-input").value = value;
  row.querySelector('input[type="number"]').value = value;
  render();
  saveState();
}

function shiftWeek(direction) {
  const current = parseIsoDate(state.weekStart);
  const next = new Date(current.getTime() + direction * WEEK_MS);
  state.weekStart = formatIsoDate(next);
  render();
  saveState();
}

function randomizeWeek() {
  const profiles = [
    { sleep: 49, work: 38, walking: 14, friends: 16, creating: 18, scrolling: 15, recovering: 10, overthinking: 5, cafe: 2, joy: 1 },
    { sleep: 62, work: 30, walking: 7, friends: 5, creating: 8, scrolling: 28, recovering: 18, overthinking: 7, cafe: 3, joy: 0 },
    { sleep: 45, work: 52, walking: 9, friends: 9, creating: 6, scrolling: 20, recovering: 8, overthinking: 14, cafe: 4, joy: 1 },
    { sleep: 56, work: 36, walking: 16, friends: 12, creating: 16, scrolling: 12, recovering: 11, overthinking: 5, cafe: 3, joy: 1 },
  ];
  const selected = profiles[Math.floor(Math.random() * profiles.length)];
  state.hours = { ...selected };
  state.tagNonce += 1;
  syncControls();
  render();
  saveState();
  showToast("サンプルの1週間を作りました。");
}

function resetWeek() {
  state = structuredClone(defaults);
  syncControls();
  render();
  saveState();
  showToast("初期状態に戻しました。");
}

function syncControls() {
  categories.forEach((category) => {
    const row = els.categoryList.querySelector(`[data-category="${category.id}"]`);
    if (!row) return;
    row.querySelector(".range-input").value = state.hours[category.id];
    row.querySelector('input[type="number"]').value = state.hours[category.id];
  });
}

function render() {
  const metrics = getMetrics();
  const dates = getWeekDates(state.weekStart);
  const tags = getTags(metrics);
  const theme = themeMeta[state.theme] || themeMeta.filter;

  els.shell.dataset.theme = state.theme;
  renderPressedState("[data-tone]", state.tone);
  renderPressedState("[data-theme]", state.theme);

  els.totalHoursLabel.textContent = `${metrics.total}h`;
  els.weekLabel.textContent = `WEEK ${dates.weekNumber}`;
  els.dateRangeLabel.textContent = `${dates.range}`;
  els.receiptWeek.textContent = `WEEK ${dates.weekNumber}`;
  els.receiptPeriod.textContent = dates.range;
  els.receiptTotal.textContent = `${metrics.total}h`;
  els.receiptSummary.textContent = getSummary(metrics);
  els.subtotalValue.textContent = `${metrics.total}h`;
  els.taxValue.textContent = `+${state.hours.overthinking}h`;
  els.creditValue.textContent = `-${state.hours.recovering}h`;
  els.adjustedTotal.textContent = `${metrics.adjusted}h`;
  els.receiptCaption.textContent = getReceiptCaption(metrics);
  els.shareCaption.value = state.caption;
  els.captionCount.textContent = `${state.caption.length} / 200`;

  els.receiptItems.innerHTML = categories
    .map((category) => {
      const value = state.hours[category.id];
      const percent = getPercent(value, metrics.base);
      const width = Math.min(100, Math.round((value / category.max) * 100));
      return `
        <div class="receipt-item">
          <div class="item-label">
            <span aria-hidden="true">${category.icon}</span>
            <span class="names"><strong>${category.jp}</strong><small>${category.en}</small></span>
          </div>
          <strong class="hours">${value}h</strong>
          <strong class="percent">${percent}%</strong>
          <div class="bar-track" aria-hidden="true">
            <div class="bar-fill" style="width: ${width}%; background: ${category.color}"></div>
          </div>
        </div>
      `;
    })
    .join("");

  renderDonut(metrics);
  renderTags(tags);
  drawReceiptCanvas(metrics, dates, tags, theme);
}

function renderPressedState(selector, activeValue) {
  document.querySelectorAll(selector).forEach((button) => {
    const value = button.dataset.tone || button.dataset.theme;
    const active = value === activeValue;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function renderDonut(metrics) {
  const sorted = getRatioItems(metrics);
  const segments = [];
  let cursor = 0;

  sorted.forEach((item) => {
    const degrees = (item.value / metrics.base) * 360;
    segments.push(`${item.color} ${cursor.toFixed(2)}deg ${(cursor + degrees).toFixed(2)}deg`);
    cursor += degrees;
  });

  els.donutChart.style.background = `conic-gradient(${segments.join(", ")})`;
  els.ratioList.innerHTML = sorted
    .map(
      (item) => `
        <div class="ratio-row">
          <span class="ratio-dot" style="background: ${item.color}"></span>
          <span>${item.label}</span>
          <span>${getPercent(item.value, metrics.base)}%</span>
        </div>
      `,
    )
    .join("");
}

function renderTags(tags) {
  els.tagList.innerHTML = tags.map((tag) => `<span class="tag">${tag}</span>`).join("");
}

function getMetrics() {
  const total = categories.reduce((sum, category) => sum + Number(state.hours[category.id] || 0), 0);
  const base = Math.max(168, total);
  const other = Math.max(0, 168 - total);
  const adjusted = Math.max(0, total + state.hours.overthinking - state.hours.recovering);
  return { total, base, other, adjusted };
}

function getRatioItems(metrics) {
  const primary = categories
    .map((category) => ({
      label: category.en,
      value: Number(state.hours[category.id] || 0),
      color: category.color,
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const used = primary.reduce((sum, item) => sum + item.value, 0);
  const other = Math.max(0, metrics.base - used);
  if (other > 0) {
    primary.push({ label: metrics.total > 168 ? "OVER" : "OTHER", value: other, color: "#e3e7ee" });
  }
  return primary;
}

function getSummary(metrics) {
  if (metrics.total > 176) return state.tone === "real" ? "かなり詰まった週でした。" : "時間が増殖しています。";
  if (state.hours.recovering >= 16) return state.tone === "real" ? "回復をちゃんと買い戻した週。" : "回復ポイント還元中。";
  if (state.hours.creating >= 14) return state.tone === "real" ? "つくる時間が残っていた週。" : "創作費、ちゃんと計上。";
  if (state.hours.overthinking >= 12) return state.tone === "real" ? "考えすぎも含めて生活。" : "脳内会議が多すぎます。";
  return state.tone === "real" ? "今週も、おつかれさまでした。" : "生存、領収しました。";
}

function getReceiptCaption(metrics) {
  if (state.tone === "unserious") {
    if (state.hours.scrolling >= 24) return "スクロール税、納めすぎ。";
    if (state.hours.overthinking >= 12) return "考えすぎ課金が高い。";
    if (metrics.adjusted <= 150) return "回復ポイントで黒字です。";
    return "ちゃんと生きてる。えらい！";
  }

  if (state.hours.recovering >= 16) return "休むことも、今週の成果。";
  if (state.hours.friends >= 14) return "人と会って、生活が戻った。";
  if (state.hours.creating >= 14) return "少しでも作ったなら残る。";
  return "ちゃんと生きてる。えらい！";
}

function getTags(metrics) {
  const source = state.tone === "real" ? realTags : unseriousTags;
  const base = source[state.tagNonce % source.length];
  const picked = [...base];

  if (state.hours.sleep >= 60) picked[0] = state.tone === "real" ? "よく寝た" : "睡眠富豪";
  if (state.hours.work >= 48) picked[1] = state.tone === "real" ? "働きすぎ注意" : "仕事に吸われた";
  if (state.hours.scrolling >= 24) picked[2] = state.tone === "real" ? "画面多め" : "親指勤務";
  if (metrics.other >= 10) picked[3] = state.tone === "real" ? "余白あり" : "未分類の人生";

  return picked.slice(0, 6);
}

function getWeekDates(isoStart) {
  const start = parseIsoDate(isoStart);
  const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  return {
    weekNumber: getIsoWeek(start),
    range: `${formatReceiptDate(start)} - ${formatReceiptDate(end)}, ${end.getFullYear()}`,
    start,
    end,
  };
}

function parseIsoDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatReceiptDate(date) {
  const month = date.toLocaleString("en-US", { month: "short" }).toUpperCase();
  return `${month} ${date.getDate()}`;
}

function getIsoWeek(date) {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target - yearStart) / 86400000 + 1) / 7);
}

function getPercent(value, base) {
  return ((value / base) * 100).toFixed(1);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
}

function drawReceiptCanvas(metrics, dates, tags, theme) {
  const canvas = els.canvas;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#f6f8fb";
  ctx.fillRect(0, 0, w, h);

  drawBackgroundPattern(ctx, w, h, theme);

  const receipt = { x: 190, y: 82, width: 820, height: 1586 };
  ctx.save();
  ctx.shadowColor = theme.shadow;
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 28;
  roundRect(ctx, receipt.x, receipt.y, receipt.width, receipt.height, 4);
  ctx.fillStyle = theme.paper;
  ctx.fill();
  ctx.restore();

  drawPaperTexture(ctx, receipt);
  drawTape(ctx, receipt, theme);

  const left = receipt.x + 70;
  const right = receipt.x + receipt.width - 70;
  let y = receipt.y + 100;

  ctx.fillStyle = "#101114";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = "900 74px ui-monospace, Menlo, monospace";
  ctx.fillText("LIFE RECEIPT 2026", receipt.x + receipt.width / 2, y);
  y += 60;
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.fillText("人生レシート", receipt.x + receipt.width / 2, y);

  ctx.fillStyle = "#08090a";
  ctx.fillRect(right - 138, y - 38, 118, 40);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 22px ui-monospace, Menlo, monospace";
  ctx.fillText(`WEEK ${dates.weekNumber}`, right - 79, y - 12);

  y += 54;
  drawDashedLine(ctx, left, right, y);
  y += 46;
  ctx.fillStyle = "#101114";
  ctx.font = "900 26px ui-monospace, Menlo, monospace";
  ctx.fillText(dates.range, receipt.x + receipt.width / 2, y);
  y += 42;
  drawDashedLine(ctx, left, right, y);
  y += 74;

  ctx.textAlign = "left";
  ctx.font = "900 38px ui-monospace, Menlo, monospace";
  ctx.fillText("TOTAL HOURS", left, y);
  ctx.font = "900 62px ui-monospace, Menlo, monospace";
  ctx.textAlign = "right";
  ctx.fillText(`${metrics.total}h`, right, y);
  y += 46;
  ctx.font = "800 24px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(getSummary(metrics), receipt.x + receipt.width / 2, y);
  y += 44;
  drawDashedLine(ctx, left, right, y);
  y += 48;

  ctx.textAlign = "left";
  ctx.font = "900 20px ui-monospace, Menlo, monospace";
  ctx.fillText("ITEM", left, y);
  ctx.textAlign = "right";
  ctx.fillText("HOURS", right - 72, y);
  ctx.fillText("%", right, y);
  y += 44;

  categories.forEach((category) => {
    const value = state.hours[category.id];
    const percent = getPercent(value, metrics.base);
    const barMax = 230;
    const barWidth = Math.min(barMax, (value / category.max) * barMax);

    ctx.textAlign = "left";
    ctx.fillStyle = "#101114";
    ctx.font = "900 25px system-ui, sans-serif";
    ctx.fillText(category.icon, left, y);
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillText(category.jp, left + 42, y);
    ctx.font = "900 12px ui-monospace, Menlo, monospace";
    ctx.fillText(category.en, left + 140, y - 3);

    ctx.fillStyle = "rgba(16,17,20,0.1)";
    roundRect(ctx, left + 262, y - 18, barMax, 12, 8);
    ctx.fill();
    ctx.fillStyle = category.color;
    roundRect(ctx, left + 262, y - 18, barWidth, 12, 8);
    ctx.fill();

    ctx.fillStyle = "#101114";
    ctx.font = "900 24px ui-monospace, Menlo, monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${value}h`, right - 72, y);
    ctx.fillText(`${percent}%`, right, y);
    y += 55;
  });

  y += 5;
  drawDashedLine(ctx, left, right, y);
  y += 46;

  ctx.font = "900 25px ui-monospace, Menlo, monospace";
  drawMathLine(ctx, left, right, y, "SUBTOTAL（使った時間）", `${metrics.total}h`);
  y += 42;
  drawMathLine(ctx, left, right, y, "EMOTIONAL TAX（考えすぎ）", `+${state.hours.overthinking}h`);
  y += 42;
  drawMathLine(ctx, left, right, y, "RECOVERY CREDIT（回復した）", `-${state.hours.recovering}h`);
  y += 52;

  ctx.fillStyle = "#050607";
  ctx.fillRect(left - 18, y - 34, right - left + 36, 78);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.font = "900 38px ui-monospace, Menlo, monospace";
  ctx.fillText("TOTAL", left, y + 18);
  ctx.fillStyle = theme.accent;
  ctx.textAlign = "right";
  ctx.font = "900 62px ui-monospace, Menlo, monospace";
  ctx.fillText(`${metrics.adjusted}h`, right - 12, y + 20);

  y += 104;
  ctx.fillStyle = theme.caption;
  ctx.textAlign = "center";
  ctx.font = "900 38px system-ui, sans-serif";
  const receiptCaption = getReceiptCaption(metrics);
  ctx.fillText(receiptCaption, receipt.x + receipt.width / 2, y);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(receipt.x + 252, y + 18);
  ctx.lineTo(receipt.x + receipt.width - 252, y + 18);
  ctx.stroke();

  y += 78;
  drawBarcode(ctx, left, y, right - left, 74);
  y += 112;

  ctx.fillStyle = "#101114";
  ctx.textAlign = "center";
  ctx.font = "900 18px ui-monospace, Menlo, monospace";
  ctx.fillText("LIFE > SCROLL > CREATE > CONNECT > RECOVER > REPEAT", receipt.x + receipt.width / 2, y);
  y += 48;
  ctx.fillText("LOCAL ONLY ・ あなただけのレシートです   ♥ THANK YOU!", receipt.x + receipt.width / 2, y);

  drawTornEdge(ctx, receipt);
  drawShareCaption(ctx, tags, theme);
}

function drawMathLine(ctx, left, right, y, label, value) {
  ctx.fillStyle = "#101114";
  ctx.textAlign = "left";
  ctx.fillText(label, left, y);
  ctx.textAlign = "right";
  ctx.fillText(value, right, y);
}

function drawShareCaption(ctx, tags, theme) {
  ctx.fillStyle = "#101114";
  ctx.textAlign = "center";
  ctx.font = "900 24px ui-monospace, Menlo, monospace";
  ctx.fillText(theme.name, 600, 1738);
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.fillStyle = "#3f4752";
  ctx.fillText(tags.map((tag) => `#${tag}`).join("  "), 600, 1774);
}

function drawBackgroundPattern(ctx, w, h, theme) {
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.24;
  ctx.fillRect(72, 1520, 112, 42);
  ctx.fillRect(w - 190, 112, 96, 34);
  ctx.globalAlpha = 1;
}

function drawPaperTexture(ctx, rect) {
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = "#101114";
  for (let i = 0; i < 360; i += 1) {
    const x = rect.x + Math.random() * rect.width;
    const y = rect.y + Math.random() * rect.height;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.restore();
}

function drawTape(ctx, receipt, theme) {
  ctx.save();
  ctx.translate(receipt.x + receipt.width - 160, receipt.y - 18);
  ctx.rotate(0.45);
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.58;
  ctx.fillRect(0, 0, 150, 46);
  ctx.strokeStyle = "rgba(93, 143, 241, 0.36)";
  ctx.lineWidth = 5;
  for (let x = -20; x < 180; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 48, 46);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDashedLine(ctx, x1, x2, y) {
  ctx.save();
  ctx.strokeStyle = "#171615";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

function drawBarcode(ctx, x, y, width, height) {
  ctx.fillStyle = "#050607";
  let cursor = x;
  const widths = [3, 5, 2, 8, 4, 2, 6, 3, 10, 2, 5, 4, 7, 3, 2, 9];
  let i = 0;
  while (cursor < x + width) {
    const bar = widths[i % widths.length];
    ctx.fillRect(cursor, y, bar, height);
    cursor += bar + widths[(i + 5) % widths.length];
    i += 1;
  }
}

function drawTornEdge(ctx, receipt) {
  ctx.fillStyle = "#f6f8fb";
  const bottom = receipt.y + receipt.height;
  ctx.beginPath();
  ctx.moveTo(receipt.x, bottom);
  for (let x = receipt.x; x <= receipt.x + receipt.width; x += 28) {
    ctx.lineTo(x + 14, bottom - 13);
    ctx.lineTo(x + 28, bottom);
  }
  ctx.lineTo(receipt.x + receipt.width, bottom + 40);
  ctx.lineTo(receipt.x, bottom + 40);
  ctx.closePath();
  ctx.fill();
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function getReceiptBlob() {
  drawReceiptCanvas(getMetrics(), getWeekDates(state.weekStart), getTags(getMetrics()), themeMeta[state.theme]);
  return new Promise((resolve, reject) => {
    els.canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("画像生成に失敗しました。"));
        return;
      }
      resolve(blob);
    }, "image/png");
  });
}

async function downloadReceipt() {
  try {
    const blob = await getReceiptBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `life-receipt-${state.weekStart}.png`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("PNGを書き出しました。");
  } catch (error) {
    showToast(error.message);
  }
}

async function copyReceipt() {
  try {
    const blob = await getReceiptBlob();
    if (!navigator.clipboard || !window.ClipboardItem) {
      showToast("このブラウザーは画像コピーに非対応です。PNGを書き出してください。");
      return;
    }
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    showToast("レシート画像をコピーしました。");
  } catch {
    showToast("画像コピーに失敗しました。PNG書き出しを使ってください。");
  }
}

async function shareReceipt() {
  try {
    const blob = await getReceiptBlob();
    const file = new File([blob], `life-receipt-${state.weekStart}.png`, { type: "image/png" });
    const shareData = {
      title: "人生レシート 2026",
      text: state.caption,
      files: [file],
    };

    if (navigator.canShare?.(shareData) && navigator.share) {
      await navigator.share(shareData);
      showToast("共有シートを開きました。");
      return;
    }

    if (navigator.share) {
      await navigator.share({
        title: "人生レシート 2026",
        text: state.caption,
      });
      showToast("共有シートを開きました。");
      return;
    }

    await downloadReceipt();
    showToast("共有非対応なのでPNGを書き出しました。");
  } catch (error) {
    if (error.name !== "AbortError") {
      showToast("共有できませんでした。PNG書き出しを使ってください。");
    }
  }
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    els.toast.classList.remove("is-visible");
  }, 2600);
}
