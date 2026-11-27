// Price Board renderer: filters, sorting, grouping and the per-deal detail view.
// All data lives in data.js; nothing is fetched from the network.
import { deals, CATEGORIES, SIGNAL_LABEL, CHECKED_DAY } from "./data.js";

const $ = (sel) => document.querySelector(sel);
const money = (n) =>
  n % 1 === 0 ? "$" + n.toLocaleString("en-US") : "$" + n.toFixed(2);
const pctOff = (d) => Math.round(((d.was - d.price) / d.was) * 100);
const saving = (d) => d.was - d.price;

const state = { q: "", cat: "All", store: "All", minDisc: 0, sort: "best" };
const SIGNAL_RANK = { "new-low": 0, strong: 1, routine: 2 };

const STORES = [...new Set(deals.map((d) => d.store))].sort();

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function badge(d) {
  return `<span class="badge ${d.signal}">${SIGNAL_LABEL[d.signal]}</span>`;
}

function priceRow(d) {
  return `<div class="price-row"><span class="price-now">${money(d.price)}</span><span class="price-was">${money(d.was)}</span><span class="off">${pctOff(d)}% OFF</span></div>`;
}

function metaLine(d) {
  return `<p class="meta">Checked ${d.checked} &middot; Save ${money(saving(d))} &middot; Source: ${escapeHtml(d.source)}</p>`;
}

function heroCard(d) {
  return `<article class="hero-card">
    <div class="card-top"><span class="store">${escapeHtml(d.store)}</span>${badge(d)}</div>
    <h3>${escapeHtml(d.title)}</h3>
    ${priceRow(d)}
    <p class="why">${escapeHtml(d.evidence)}</p>
    ${metaLine(d)}
    <a class="btn" href="${d.url}" target="_blank" rel="noopener">Shop at ${escapeHtml(d.store)} &rarr;</a>
  </article>`;
}

function dealCard(d) {
  const note = d.note ? `<p class="note">${escapeHtml(d.note)}</p>` : "";
  const code = d.code ? `<p class="code">Code / stack: ${escapeHtml(d.code)}</p>` : "";
  return `<article class="card">
    <div class="card-top"><span class="store">${escapeHtml(d.store)}</span>${badge(d)}</div>
    <h3><a href="#/deal/${d.id}">${escapeHtml(d.title)}</a></h3>
    ${priceRow(d)}
    <p class="why">${escapeHtml(d.evidence)}</p>
    ${note}${code}
    <p class="src">Checked ${d.checked} &middot; ${escapeHtml(d.source)}</p>
    <div class="actions">
      <a class="btn" href="${d.url}" target="_blank" rel="noopener">Shop at ${escapeHtml(d.store)}</a>
      <a class="btn ghost" href="#/deal/${d.id}">Why it&rsquo;s a deal</a>
    </div>
  </article>`;
}

function applyFilters(list) {
  const q = state.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (pctOff(d) < state.minDisc) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    best: (a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] || pctOff(b) - pctOff(a),
    discount: (a, b) => pctOff(b) - pctOff(a),
    saving: (a, b) => saving(b) - saving(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  return out.sort(by[state.sort]);
}

function renderStats() {
  const lows = deals.filter((d) => d.signal === "new-low").length;
  const strong = deals.filter((d) => d.signal === "strong").length;
  const totalSaved = deals.reduce((s, d) => s + saving(d), 0);
  const maxOff = Math.max(...deals.map(pctOff));
  $("#stats").innerHTML =
    `<span class="stat"><b>${deals.length}</b> deals checked</span>` +
    `<span class="stat"><b>${lows}</b> new lowest prices</span>` +
    `<span class="stat"><b>${strong}</b> strong prices</span>` +
    `<span class="stat"><b>${maxOff}%</b> deepest cut</span>` +
    `<span class="stat"><b>${money(totalSaved)}</b> total savings on the board</span>`;
}

function renderChips() {
  const counts = {};
  deals.forEach((d) => (counts[d.category] = (counts[d.category] || 0) + 1));
  const cats = ["All", ...CATEGORIES];
  $("#catChips").innerHTML = cats
    .map((c) => {
      const n = c === "All" ? deals.length : counts[c] || 0;
      return `<button class="chip" data-cat="${c}" aria-pressed="${state.cat === c}">${c} <span class="n">${n}</span></button>`;
    })
    .join("");
  document.querySelectorAll("#catChips .chip").forEach((b) =>
    b.addEventListener("click", () => {
      state.cat = b.dataset.cat;
      render();
    }),
  );
}

function renderStoreSelect() {
  const sel = $("#storeSel");
  sel.innerHTML =
    `<option value="All">All stores (${deals.length})</option>` +
    STORES.map((s) => {
      const n = deals.filter((d) => d.store === s).length;
      return `<option value="${s}">${s} (${n})</option>`;
    }).join("");
}

function renderList() {
  const filtered = applyFilters(deals);
  const heroDeals = deals.filter((d) => d.signal === "new-low");
  const showHero = state.q === "" && state.cat === "All" && state.store === "All" && state.minDisc === 0;
  $("#hero").innerHTML = showHero
    ? `<h2 class="hero-title"><span class="flame">&#9733;</span> Today's new lowest prices</h2>
       <p class="hero-sub">${heroDeals.length} deals at prices never seen before, each backed by price history or several trackers. Prices checked ${CHECKED_DAY}.</p>
       <div class="hero-grid">${heroDeals.map(heroCard).join("")}</div>`
    : "";
  const leaders = [...deals].sort((a, b) => saving(b) - saving(a)).slice(0, 5);
  $("#leaders").innerHTML = showHero
    ? `<h2>Biggest dollar savings</h2>
       <p class="sub">The five deals that save the most cash, not just the biggest percentages.</p>
       <ol class="leader-list">${leaders.map((d, i) => `<li><span class="rank">${i + 1}</span><span class="lt"><a href="#/deal/${d.id}">${escapeHtml(d.title)}</a><br><span class="ls">${escapeHtml(d.store)} &middot; ${money(d.price)} (was ${money(d.was)})</span></span><span class="save">save ${money(saving(d))}</span></li>`).join("")}</ol>`
    : "";
  $("#resultLine").textContent =
    filtered.length === deals.length
      ? `Showing all ${deals.length} deals, best verdict first.`
      : `Showing ${filtered.length} of ${deals.length} deals.`;
  if (filtered.length === 0) {
    $("#grid").innerHTML = `<div class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</div>`;
    return;
  }
  const grouped = CATEGORIES.map((c) => ({ cat: c, items: filtered.filter((d) => d.category === c) })).filter((g) => g.items.length);
  $("#grid").innerHTML = grouped
    .map(
      (g) => `<h2 class="cat-head">${g.cat}<span>${g.items.length} deal${g.items.length > 1 ? "s" : ""}</span></h2>
      <div class="grid">${g.items.map(dealCard).join("")}</div>`,
    )
    .join("");
}

function renderDetail(id) {
  const d = deals.find((x) => x.id === id);
  const el = $("#detail");
  if (!d) {
    el.hidden = true;
    return;
  }
  $("#hero").innerHTML = "";
  $("#leaders").innerHTML = "";
  $("#grid").innerHTML = "";
  $("#resultLine").textContent = "";
  el.hidden = false;
  const note = d.note ? `<dt>Watch out</dt><dd>${escapeHtml(d.note)}</dd>` : "";
  const code = d.code ? `<dt>Code / stack</dt><dd>${escapeHtml(d.code)}</dd>` : "";
  el.innerHTML = `<article class="detail-card">
    <a class="back" href="#/">&larr; Back to all deals</a>
    <div class="card-top" style="margin-top:12px"><span class="store">${escapeHtml(d.store)} &middot; ${escapeHtml(d.category)}</span>${badge(d)}</div>
    <h2>${escapeHtml(d.title)}</h2>
    <div class="big-price">${money(d.price)}<span class="was">${money(d.was)}</span> <span class="off">${pctOff(d)}% OFF</span></div>
    <dl>
      <dt>Sale price</dt><dd>${money(d.price)} (usual price ${money(d.was)} — you save ${money(saving(d))})</dd>
      <dt>Store</dt><dd>${escapeHtml(d.store)} — <a href="${d.url}" target="_blank" rel="noopener">open the product at the store</a></dd>
      <dt>Verdict</dt><dd><strong>${SIGNAL_LABEL[d.signal]}</strong> — ${escapeHtml(d.evidence)}</dd>
      <dt>Price checked</dt><dd>${d.checked} (Black Friday, Nov 27, 2026)</dd>
      <dt>Source</dt><dd>${escapeHtml(d.source)}</dd>
      ${note}${code}
    </dl>
    <a class="btn" href="${d.url}" target="_blank" rel="noopener">Shop at ${escapeHtml(d.store)} &rarr;</a>
  </article>`;
  el.scrollIntoView();
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) renderDetail(m[1]);
  else {
    $("#detail").hidden = true;
    renderList();
  }
}

function render() {
  renderChips();
  route();
}

$("#q").addEventListener("input", (e) => {
  state.q = e.target.value;
  renderList();
});
$("#storeSel").addEventListener("change", (e) => {
  state.store = e.target.value;
  renderList();
});
$("#discSel").addEventListener("change", (e) => {
  state.minDisc = Number(e.target.value);
  renderList();
});
$("#sortSel").addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderList();
});
window.addEventListener("hashchange", route);

renderStats();
renderStoreSelect();
render();
