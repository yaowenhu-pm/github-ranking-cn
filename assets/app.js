const TAB_NAMES = {
  overall: "总榜",
  ai: "AI",
  agent: "Agent",
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
  go: "Go",
  java: "Java",
  rust: "Rust",
};

let data = null;
let activeTab = "overall";

const $tabs = document.getElementById("tabs");
const $ranking = document.getElementById("ranking");
const $search = document.getElementById("search");
const $count = document.getElementById("count");
const $empty = document.getElementById("empty");
const $dateline = document.getElementById("dateline");

function deltaHtml(row) {
  if (data.previous_at === null) return "—";
  if (row.prev_rank == null) return '<span class="delta-new">新</span>';
  const d = row.prev_rank - row.rank;
  if (d > 0) return `<span class="delta-up">↑${d}</span>`;
  if (d < 0) return `<span class="delta-down">↓${-d}</span>`;
  return "—";
}

function esc(s) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// Older snapshots don't embed the source revision. Only display a matching guide.
function guideFor(row, cache) {
  if (row.guide_status) return row;
  const record = cache?.[row.full_name];
  if (record?.zh && record.en !== row.desc_en) {
    return { ...row, guide_status: "changed", desc_zh: "" };
  }
  if (record?.v === 2 && record.zh && record.en === row.desc_en) {
    return { ...row, guide_status: "current", desc_zh: record.zh };
  }
  const status = row.desc_zh ? "unverified" : row.desc_en ? "untranslated" : "empty";
  return { ...row, guide_status: status, desc_zh: "" };
}

function guideText(row) {
  const labels = {
    changed: "原文已变，导读待核",
    untranslated: "暂无中文导读",
    unverified: "导读来源待核",
    empty: "暂无简介",
  };
  if (row.guide_status === "current" && row.desc_zh) return row.desc_zh;
  return [labels[row.guide_status] || "导读待核", row.desc_en].filter(Boolean).join(" · ");
}

function render() {
  if (!data) return;
  const q = $search.value.trim().toLowerCase();
  const rows = data.lists[activeTab].filter((r) => {
    if (!q) return true;
    return (
      r.full_name.toLowerCase().includes(q) ||
      (r.desc_zh || "").toLowerCase().includes(q) ||
      (r.desc_en || "").toLowerCase().includes(q)
    );
  });

  $ranking.innerHTML = rows
    .map((r) => {
      const name = r.full_name.split("/")[1];
      const desc = guideText(r);
      const LANG_TABS = ["python", "javascript", "typescript", "go", "java", "rust"];
      const lang = !LANG_TABS.includes(activeTab) && r.language ? `<span class="lang-tag">${esc(r.language)}</span>` : "";
      const biliUrl = `https://search.bilibili.com/all?keyword=${encodeURIComponent(name)}`;
      return `<li class="row${r.rank <= 3 ? " top3" : ""}">
        <div class="row-grid">
          <span class="num">${String(r.rank).padStart(2, "0")}</span>
          <span class="body-col">
            <a class="repo-link" href="${r.url}" target="_blank" rel="noopener" title="${esc(r.full_name)}">
              <span class="repo-name">${esc(name)}</span><span class="go">↗</span>
            </a>
            <p class="desc">${esc(desc)}</p>
          </span>
          <span class="meta-col">
            <span class="stars">${r.stars.toLocaleString("en-US")}</span>
            <div class="sub-meta">${deltaHtml(r)}${lang}</div>
            <a class="bili" href="${biliUrl}" target="_blank" rel="noopener">B站讲解</a>
          </span>
        </div>
      </li>`;
    })
    .join("");

  $count.textContent = q ? `${rows.length} / ${data.lists[activeTab].length} 个项目` : `共 ${rows.length} 个项目`;
  $empty.hidden = rows.length > 0;
}

function renderTabs() {
  $tabs.innerHTML = Object.keys(data.lists)
    .map((key) => `<button class="tab${key === activeTab ? " active" : ""}" data-key="${key}">${TAB_NAMES[key] || key}</button>`)
    .join("");
}

$tabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  activeTab = btn.dataset.key;
  $search.value = "";
  renderTabs();
  render();
  window.scrollTo({ top: 0 });
});

$search.addEventListener("input", render);

async function readJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("数据请求失败");
  return response.json();
}

async function loadRankings() {
  const snapshot = await readJson("data/rankings.json");
  const legacy = Object.values(snapshot.lists).some(rows => rows.some(row => !row.guide_status));
  const cache = legacy ? await readJson("data/translations.json").catch(() => null) : null;
  for (const [key, rows] of Object.entries(snapshot.lists)) {
    snapshot.lists[key] = rows.map(row => guideFor(row, cache));
  }
  data = snapshot;
  const comparison = snapshot.previous_at === null ? "暂无对比快照"
    : "对比上次快照 " + (snapshot.previous_at || "（旧版未记录时间）");
  $dateline.textContent = "本次快照 " + snapshot.updated_at + " · " + comparison;
  renderTabs();
  render();
}

loadRankings().catch(() => {
  $dateline.textContent = "数据加载失败，请稍后刷新重试";
});
