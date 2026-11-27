// Price Board renderer: filters, sorting, grouping and the per-deal detail view.
// All data lives in data.js; nothing is fetched from the network.
import { deals, CATEGORIES, SIGNAL_LABEL } from "./data.js";

const $ = (sel) => document.querySelector(sel);
// Non-integer prices print with two decimals ($169.99, never $169.9).
const money = (n) =>
  n % 1 === 0
    ? "$" + n.toLocaleString("en-US")
    : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Where a list price is inflated, the real street price is the honest base.
const base = (d) => d.street ?? d.was;
const pctOff = (d) => Math.round(((base(d) - d.price) / base(d)) * 100);
const saving = (d) => base(d) - d.price;

// "Nov 27, 6:39 AM ET" — the time that deal's price was actually verified.
const CHECKED_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const checkedLabel = (d) => CHECKED_FMT.format(new Date(d.checkedAt)) + " ET";
const endsLabel = (iso) => {
  const [, m, day] = iso.split("-").map(Number);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${MONTHS[m - 1]} ${day}`;
};

const state = { q: "", cat: "All", store: "All", minDisc: 0, sort: "best" };
const SIGNAL_RANK = { "new-low": 0, strong: 1, routine: 2 };
const SORT_LABEL = {
  best: "best verdict first",
  discount: "biggest discount first",
  saving: "biggest dollar saving first",
  "price-asc": "lowest price first",
  "price-desc": "highest price first",
};

const STORES = [...new Set(deals.map((d) => d.store))].sort();

// Self-made category icons (simple line drawings, no brand logos).
const CAT_ICON = {
  Electronics: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="11" rx="2"/><path d="M9 21h6M12 16v5"/></svg>',
  TV: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/></svg>',
  Vacuums: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="15" r="6"/><path d="M13.5 10.5 20 4"/></svg>',
  Kitchen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M8 7h8M2 11h2M20 11h2"/></svg>',
  Toys: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/><rect x="8" y="4" width="8" height="8"/></svg>',
  Fashion: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a2 2 0 1 0-2-2"/><path d="M12 8 3.5 18h17z"/></svg>',
  Home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/></svg>',
};

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function badge(d) {
  return `<span class="badge ${d.signal}">${SIGNAL_LABEL[d.signal]}</span>`;
}

function endsTag(d) {
  return d.ends ? `<p class="ends">Ends ${endsLabel(d.ends)}</p>` : "";
}

function priceRow(d) {
  return `<div class="price-row"><span class="price-now">${money(d.price)}</span><span class="price-was">${money(base(d))}</span><span class="off">${pctOff(d)}% OFF</span></div>`;
}

function metaLine(d) {
  return `<p class="meta">Checked ${checkedLabel(d)} &middot; Save ${money(saving(d))} &middot; Source: ${escapeHtml(d.source)}</p>`;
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
    ${endsTag(d)}
    <p class="why">${escapeHtml(d.evidence)}</p>
    ${note}${code}
    <p class="src">Checked ${checkedLabel(d)} &middot; ${escapeHtml(d.source)}</p>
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
      const icon = c === "All" ? "" : `<span class="chip-icon">${CAT_ICON[c] || ""}</span>`;
      return `<button class="chip" data-cat="${c}" aria-pressed="${state.cat === c}">${icon}${c} <span class="n">${n}</span></button>`;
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
       <p class="hero-sub">${heroDeals.length} deals at prices never seen before, each backed by price history or several trackers. Prices checked Nov 27, 2026.</p>
       <div class="hero-grid">${heroDeals.map(heroCard).join("")}</div>`
    : "";
  const leaders = [...deals].sort((a, b) => saving(b) - saving(a)).slice(0, 5);
  $("#leaders").innerHTML = showHero
    ? `<h2>Biggest dollar savings</h2>
       <p class="sub">The five deals that save the most cash, not just the biggest percentages.</p>
       <ol class="leader-list">${leaders.map((d, i) => `<li><span class="rank">${i + 1}</span><span class="lt"><a href="#/deal/${d.id}">${escapeHtml(d.title)}</a><br><span class="ls">${escapeHtml(d.store)} &middot; ${money(d.price)} (was ${money(base(d))})</span></span><span class="save">save ${money(saving(d))}</span></li>`).join("")}</ol>`
    : "";
  $("#resultLine").textContent =
    filtered.length === deals.length
      ? `Showing all ${deals.length} deals, ${SORT_LABEL[state.sort]}.`
      : `Showing ${filtered.length} of ${deals.length} deals, ${SORT_LABEL[state.sort]}.`;
  if (filtered.length === 0) {
    $("#grid").innerHTML = `<div class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</div>`;
    return;
  }
  // "Best verdict first" groups by category; any other sort is a flat grid
  // in that sort's order, so the ordering is what the shopper asked for.
  if (state.sort !== "best") {
    $("#grid").innerHTML = `<div class="grid">${filtered.map(dealCard).join("")}</div>`;
    return;
  }
  const grouped = CATEGORIES.map((c) => ({ cat: c, items: filtered.filter((d) => d.category === c) })).filter((g) => g.items.length);
  $("#grid").innerHTML = grouped
    .map(
      (g) => `<h2 class="cat-head"><span><span class="cat-icon">${CAT_ICON[g.cat] || ""}</span>${g.cat}</span><span>${g.items.length} deal${g.items.length > 1 ? "s" : ""}</span></h2>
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
  const ends = d.ends ? `<dt>Sale ends</dt><dd>${endsLabel(d.ends)}, 2026</dd>` : "";
  const listPrice = d.street ? ` List price ${money(d.was)}.` : "";
  el.innerHTML = `<article class="detail-card">
    <a class="back" href="#/">&larr; Back to all deals</a>
    <div class="card-top" style="margin-top:12px"><span class="store">${escapeHtml(d.store)} &middot; ${escapeHtml(d.category)}</span>${badge(d)}</div>
    <h2>${escapeHtml(d.title)}</h2>
    <div class="big-price">${money(d.price)}<span class="was">${money(base(d))}</span> <span class="off">${pctOff(d)}% OFF</span></div>
    <dl>
      <dt>Sale price</dt><dd>${money(d.price)} (usual price ${money(base(d))} — you save ${money(saving(d))}).${listPrice}</dd>
      <dt>Store</dt><dd>${escapeHtml(d.store)} — <a href="${d.url}" target="_blank" rel="noopener">open the product at the store</a></dd>
      <dt>Verdict</dt><dd><strong>${SIGNAL_LABEL[d.signal]}</strong> — ${escapeHtml(d.evidence)}</dd>
      <dt>Price checked</dt><dd>${checkedLabel(d)} (Black Friday, Nov 27, 2026)</dd>
      ${ends}
      <dt>Source</dt><dd>${escapeHtml(d.source)}</dd>
      ${note}${code}
    </dl>
    <a class="btn" href="${d.url}" target="_blank" rel="noopener">Shop at ${escapeHtml(d.store)} &rarr;</a>
  </article>`;
  el.scrollIntoView();
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    const d = deals.find((x) => x.id === m[1]);
    if (d) renderDetail(m[1]);
    else {
      // Unknown deal id: fall back to the full list, never a blank page.
      $("#detail").hidden = true;
      renderList();
    }
  } else {
    $("#detail").hidden = true;
    renderList();
  }
}

function render() {
  renderChips();
  route();
}

// Searching or changing a filter while a detail view is open returns to the
// list first, so the detail and the list never overlap.
function showList() {
  $("#detail").hidden = true;
  if (location.hash.startsWith("#/deal/")) history.replaceState(null, "", "#/");
  renderList();
}

$("#q").addEventListener("input", (e) => {
  state.q = e.target.value;
  showList();
});
$("#storeSel").addEventListener("change", (e) => {
  state.store = e.target.value;
  showList();
});
$("#discSel").addEventListener("change", (e) => {
  state.minDisc = Number(e.target.value);
  showList();
});
$("#sortSel").addEventListener("change", (e) => {
  state.sort = e.target.value;
  showList();
});
window.addEventListener("hashchange", route);

renderStats();
renderStoreSelect();
render();
