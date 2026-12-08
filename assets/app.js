const PINNED = ["documentary", "travel"];
const DEFAULT_CATEGORY = "documentary";
const PAGE = 24;

const state = {
  prompts: [],
  byId: new Map(),
  category: DEFAULT_CATEGORY,
  q: "",
  aspect: "all",
  ref: "all",
  shown: PAGE,
  focusId: "",
};

const els = {
  headerStat: document.getElementById("header-stat"),
  nav: document.getElementById("cat-nav"),
  search: document.getElementById("search"),
  searchClear: document.getElementById("search-clear"),
  title: document.getElementById("results-title"),
  meta: document.getElementById("results-meta"),
  list: document.getElementById("list"),
  more: document.getElementById("more"),
  reset: document.getElementById("reset"),
  toast: document.getElementById("toast"),
};

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function lines(value) {
  if (Array.isArray(value)) return value.map((item) => String(item ?? "")).filter(Boolean);
  if (value == null) return [];
  return [String(value)];
}

function categoryName(slug) {
  if (slug === "all") return "全部";
  const hit = state.prompts.find((item) => item.category === slug);
  return hit ? hit.category_zh : slug;
}

function readHash() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  const requested = params.get("c") || DEFAULT_CATEGORY;
  const known = new Set(state.prompts.map((item) => item.category));
  known.add("all");
  let category = requested;
  if (!known.has(category)) {
    const byName = state.prompts.find((item) => item.category_zh === requested);
    category = byName ? byName.category : DEFAULT_CATEGORY;
  }
  state.category = category;
  state.q = params.get("q") || "";
  const aspect = params.get("a") || "all";
  state.aspect = aspect === "9:16" || aspect === "16:9" ? aspect : "all";
  const ref = params.get("r") || "all";
  state.ref = ref === "yes" || ref === "no" ? ref : "all";
  state.focusId = params.get("id") || "";
  if (state.focusId && !params.get("c")) {
    const target = state.byId.get(state.focusId);
    if (target) state.category = target.category;
  }
}

function hashString() {
  const params = new URLSearchParams();
  if (state.category !== DEFAULT_CATEGORY) params.set("c", state.category);
  if (state.q) params.set("q", state.q);
  if (state.aspect !== "all") params.set("a", state.aspect);
  if (state.ref !== "all") params.set("r", state.ref);
  if (state.focusId) params.set("id", state.focusId);
  const query = params.toString();
  return query ? `#${query}` : "";
}

function writeHash(mode) {
  const next = hashString();
  if (next === location.hash || (next === "" && location.hash === "")) return;
  const url = next || location.pathname + location.search;
  history[mode === "push" ? "pushState" : "replaceState"](null, "", url);
}

function haystack(item) {
  return [item.id, item.title, item.prompt_zh, ...(item.tags || [])].join("\n").toLowerCase();
}

function matchesQuery(item, query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const text = haystack(item);
  return terms.every((term) => text.includes(term));
}

function matchesAspect(item) {
  return state.aspect === "all" || item.aspect === state.aspect;
}

function matchesRef(item) {
  if (state.ref === "all") return true;
  return state.ref === "yes" ? item.needs_reference === true : item.needs_reference === false;
}

function inCategory(item, slug) {
  return slug === "all" || item.category === slug;
}

function filtered() {
  return state.prompts.filter(
    (item) => inCategory(item, state.category) && matchesQuery(item, state.q) && matchesAspect(item) && matchesRef(item)
  );
}

function categoryStats() {
  const map = new Map();
  for (const item of state.prompts) {
    if (!map.has(item.category)) {
      map.set(item.category, { slug: item.category, zh: item.category_zh, count: 0, hits: 0 });
    }
    const row = map.get(item.category);
    row.count += 1;
    if (matchesQuery(item, state.q) && matchesAspect(item) && matchesRef(item)) row.hits += 1;
  }
  const pinned = PINNED.map((slug) => map.get(slug)).filter(Boolean);
  const rest = [...map.values()].filter((row) => !PINNED.includes(row.slug));
  rest.sort((a, b) => b.count - a.count || a.zh.localeCompare(b.zh, "zh-Hans"));
  const allHits = state.prompts.filter((item) => matchesQuery(item, state.q) && matchesAspect(item) && matchesRef(item)).length;
  return { pinned, rest, allCount: state.prompts.length, allHits };
}

function catButton(row, activeSlug, searching) {
  const current = row.slug === activeSlug ? ' aria-current="page"' : "";
  const dim = searching && row.hits === 0 ? " is-dim" : "";
  const count = searching ? row.hits : row.count;
  return `<button type="button" class="cat-btn${dim}" data-cat="${esc(row.slug)}"${current}><span>${esc(row.zh)}</span><span class="count">${count}</span></button>`;
}

function renderNav(scrollCurrent) {
  const { pinned, rest, allCount, allHits } = categoryStats();
  const searching = Boolean(state.q) || state.aspect !== "all" || state.ref !== "all";
  const allCurrent = state.category === "all" ? ' aria-current="page"' : "";
  const allDim = searching && allHits === 0 ? " is-dim" : "";
  const parts = [
    `<button type="button" class="cat-btn${allDim}" data-cat="all"${allCurrent}><span>全部</span><span class="count">${searching ? allHits : allCount}</span></button>`,
    `<span class="nav-label">优先</span>`,
    ...pinned.map((row) => catButton(row, state.category, searching)),
    `<span class="nav-rule"></span>`,
    ...rest.map((row) => catButton(row, state.category, searching)),
  ];
  const left = els.nav.scrollLeft;
  const top = els.nav.parentElement.scrollTop;
  els.nav.innerHTML = parts.join("");
  els.nav.scrollLeft = left;
  els.nav.parentElement.scrollTop = top;
  if (scrollCurrent && window.matchMedia("(max-width: 860px)").matches) {
    const current = els.nav.querySelector('[aria-current="page"]');
    if (current) current.scrollIntoView({ inline: "center", block: "nearest" });
  }
}

function shotsHtml(shots) {
  if (!Array.isArray(shots) || !shots.length) return "";
  const items = shots
    .map(
      (shot) => `<li><div class="shot-t">${esc(shot.t)}</div><p class="shot-action">${esc(shot.action)}</p><p class="shot-cam">${esc(shot.camera)}</p></li>`
    )
    .join("");
  return `<ol class="shots">${items}</ol>`;
}

function kv(label, value) {
  const text = lines(value).join("\n");
  if (!text) return "";
  return `<div class="kv"><dt>${esc(label)}</dt><dd>${esc(text)}</dd></div>`;
}

function fixHtml(fix) {
  const items = lines(fix);
  if (!items.length) return "";
  if (items.length === 1) return `<p>${esc(items[0])}</p>`;
  return `<ul class="fix-list">${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
}

function variantsHtml(item) {
  if (!Array.isArray(item.variants) || !item.variants.length) return "";
  return item.variants
    .map((variant, index) => {
      return `<div class="variant"><div><h4>${esc(variant.name)}</h4><p>${esc(variant.prompt_zh)}</p></div><button type="button" class="mini" data-copy="variant" data-id="${esc(item.id)}" data-variant="${index}">复制变体</button></div>`;
    })
    .join("");
}

function cardHtml(item) {
  const tags = (item.tags || []).map((tag) => `<li class="pill tag">${esc(tag)}</li>`).join("");
  const refClass = item.needs_reference ? "ref-yes" : "ref-no";
  const refText = item.needs_reference ? "需要参考图" : "无需参考图";
  const target = state.focusId === item.id ? " is-target" : "";
  const production = [
    shotsHtml(item.shots),
    kv("运镜", item.camera),
    kv("灯光", item.lighting),
    kv("声音", item.sound),
    kv("调色", item.grading),
  ].join("");
  return `<article class="card${target}" id="prompt-${esc(item.id)}">
    <div class="card-top">
      <a class="pid" href="#id=${esc(item.id)}">${esc(item.id)}</a>
      <span class="diff" data-level="${esc(item.difficulty)}">${esc(item.difficulty)}</span>
    </div>
    <h3>${esc(item.title)}</h3>
    <ul class="meta">
      <li class="pill aspect" data-aspect="${esc(item.aspect)}">${esc(item.aspect)}</li>
      <li class="pill seconds">${esc(item.seconds)} 秒</li>
      <li class="pill ${refClass}">${refText}</li>
      <li class="pill">${esc(item.category_zh)}</li>
      ${tags}
    </ul>
    <section class="block">
      <div class="block-head">
        <span class="block-label">中文提示词</span>
        <button type="button" class="copy-btn" data-copy="zh" data-id="${esc(item.id)}">复制中文提示词</button>
      </div>
      <p class="prompt">${esc(item.prompt_zh)}</p>
    </section>
    <section class="block">
      <div class="block-head">
        <span class="block-label">负面提示词</span>
        <button type="button" class="copy-btn secondary" data-copy="neg" data-id="${esc(item.id)}">复制负面提示词</button>
      </div>
      <p class="negative">${esc(item.negative)}</p>
    </section>
    <div class="folds">
      <details>
        <summary>英文提示词</summary>
        <div class="fold-body">${esc(item.prompt_en)}</div>
      </details>
      <details>
        <summary>分镜与制作</summary>
        <div class="fold-body">${production}</div>
      </details>
      <details>
        <summary>风格变体</summary>
        <div class="fold-body">${variantsHtml(item)}</div>
      </details>
      <details>
        <summary>翻车修复</summary>
        <div class="fold-body">${fixHtml(item.fix)}</div>
      </details>
    </div>
  </article>`;
}

function isLanding() {
  return state.category === DEFAULT_CATEGORY && !state.q && state.aspect === "all" && state.ref === "all" && !state.focusId;
}

function render(reset, scrollCurrent) {
  if (reset) state.shown = PAGE;
  const rows = filtered();
  if (state.focusId) {
    const index = rows.findIndex((item) => item.id === state.focusId);
    if (index >= state.shown) state.shown = index + 1;
  }
  const searching = Boolean(state.q);
  els.title.textContent = categoryName(state.category);
  const noun = searching ? `条匹配「${state.q}」` : "条";
  els.meta.textContent = rows.length ? `${rows.length} ${noun}` : searching ? `没有匹配「${state.q}」` : "没有提示词";
  if (els.search.value !== state.q) els.search.value = state.q;
  els.searchClear.hidden = !state.q;
  els.reset.hidden = isLanding();
  document.querySelectorAll("#aspect-filters button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.aspect === state.aspect));
  });
  document.querySelectorAll("#ref-filters button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.ref === state.ref));
  });
  renderNav(scrollCurrent);

  const visible = rows.slice(0, state.shown);
  if (!rows.length) {
    const globalHits = state.prompts.filter((item) => matchesQuery(item, state.q) && matchesAspect(item) && matchesRef(item)).length;
    const broaden =
      state.category !== "all" && globalHits > 0
        ? `<button type="button" class="ghost-btn" id="search-all">在全库中查看这 ${globalHits} 条</button>`
        : "";
    els.list.innerHTML = `<div class="empty"><p>没有匹配的提示词</p><p>试试标题、正文、标签或编号，例如 MP113。</p>${broaden}</div>`;
  } else {
    els.list.innerHTML = visible.map(cardHtml).join("");
  }
  const hiddenCount = rows.length - visible.length;
  els.more.hidden = hiddenCount <= 0;
  els.more.textContent = hiddenCount > 0 ? `显示全部 ${rows.length} 条` : "";

  if (state.focusId) {
    const card = document.getElementById(`prompt-${CSS.escape(state.focusId)}`);
    if (card) card.scrollIntoView({ block: "center" });
  }
}

let toastTimer = 0;
function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 1600);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function flash(button, label) {
  const original = button.dataset.label || button.textContent;
  button.dataset.label = original;
  button.textContent = label;
  button.classList.add("is-done");
  clearTimeout(button._timer);
  button._timer = setTimeout(() => {
    button.textContent = button.dataset.label;
    button.classList.remove("is-done");
  }, 1400);
}

async function copyFrom(button) {
  const item = state.byId.get(button.dataset.id);
  if (!item) return;
  let text = "";
  let okLabel = "已复制";
  let doneLabel = "已复制";
  if (button.dataset.copy === "zh") {
    text = item.prompt_zh || "";
    okLabel = "已复制中文提示词";
    doneLabel = "已复制";
  } else if (button.dataset.copy === "neg") {
    text = item.negative || "";
    okLabel = "已复制负面提示词";
    doneLabel = "已复制";
  } else if (button.dataset.copy === "variant") {
    const variant = (item.variants || [])[Number(button.dataset.variant)];
    text = variant ? variant.prompt_zh || "" : "";
    okLabel = "已复制变体提示词";
    doneLabel = "已复制";
  }
  if (!text) {
    toast("这条没有可复制的内容");
    return;
  }
  const ok = await copyText(text);
  if (ok) {
    toast(okLabel);
    flash(button, doneLabel);
  } else {
    toast("复制失败，请长按文本手动复制");
  }
}

function apply(mode) {
  state.focusId = "";
  writeHash(mode);
  render(true);
}

function bind() {
  els.nav.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cat]");
    if (!button) return;
    state.category = button.dataset.cat;
    state.focusId = "";
    writeHash("push");
    render(true, true);
    if (window.matchMedia("(max-width: 860px)").matches) {
      document.getElementById("content").scrollIntoView({ block: "start" });
    }
  });

  els.search.addEventListener("input", () => {
    state.q = els.search.value;
    apply("replace");
  });

  els.searchClear.addEventListener("click", () => {
    state.q = "";
    apply("replace");
    els.search.focus();
  });

  document.getElementById("aspect-filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-aspect]");
    if (!button) return;
    state.aspect = button.dataset.aspect;
    apply("replace");
  });

  document.getElementById("ref-filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-ref]");
    if (!button) return;
    state.ref = button.dataset.ref;
    apply("replace");
  });

  els.reset.addEventListener("click", () => {
    state.category = DEFAULT_CATEGORY;
    state.q = "";
    state.aspect = "all";
    state.ref = "all";
    state.focusId = "";
    writeHash("push");
    render(true);
  });

  els.more.addEventListener("click", () => {
    state.shown = state.prompts.length;
    render(false);
  });

  els.list.addEventListener("click", (event) => {
    const copyButton = event.target.closest("[data-copy]");
    if (copyButton) {
      copyFrom(copyButton);
      return;
    }
    if (event.target.id === "search-all") {
      state.category = "all";
      apply("push");
      return;
    }
    const link = event.target.closest("a.pid");
    if (link) {
      event.preventDefault();
      state.focusId = link.textContent.trim();
      writeHash("push");
      render(false);
    }
  });

  window.addEventListener("popstate", () => {
    readHash();
    render(true);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== els.search) {
      event.preventDefault();
      els.search.focus();
    }
    if (event.key === "Escape" && document.activeElement === els.search && state.q) {
      state.q = "";
      apply("replace");
    }
  });
}

async function main() {
  if (location.protocol === "file:") {
    els.headerStat.textContent = "需要本地服务器";
    els.title.textContent = "请用本地服务器打开";
    els.meta.textContent = "";
    els.list.innerHTML =
      '<div class="empty"><p>直接双击打不开提示词数据</p><p>在仓库目录运行 <code>python3 -m http.server 8080</code>，然后打开 http://127.0.0.1:8080/</p></div>';
    return;
  }
  try {
    const response = await fetch(new URL("data/prompts.json", document.baseURI));
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("格式不对");
    state.prompts = data.filter((item) => item && item.id);
    state.byId = new Map(state.prompts.map((item) => [item.id, item]));
  } catch (error) {
    els.headerStat.textContent = "加载失败";
    els.title.textContent = "提示词没有载入";
    els.meta.textContent = "";
    els.list.innerHTML = `<div class="empty"><p>读取 data/prompts.json 失败</p><p>${esc(error.message || "未知错误")}</p></div>`;
    return;
  }
  const categories = new Set(state.prompts.map((item) => item.category)).size;
  els.headerStat.textContent = `${state.prompts.length} 条 · ${categories} 类`;
  document.getElementById("cat-label").textContent = `分类 · ${categories}`;
  readHash();
  bind();
  render(true);
}

main();
