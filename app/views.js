// HTML for Lantern Deals, built from the deal data. Every value is escaped
// before it goes into the page, and every card shows the same facts: product,
// store, sale price, usual price, discount, store link, check time, source
// and the honest verdict on whether it is really a deal.

import { CATEGORIES, DISCOUNT_BANDS, SORTS, STORES, percentOff, saved, verdictLabel, verdictRank } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const day = (iso) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

function optionList(values, current) {
  return values.map((v) => `<option value="${escape(v)}"${v === current ? " selected" : ""}>${escape(v)}</option>`).join("");
}

function bandOptions(bands, current) {
  return bands.map((b) => `<option value="${escape(b.id)}"${b.id === current ? " selected" : ""}>${escape(b.label)}</option>`).join("");
}

function sortOptions(sorts, current) {
  return sorts.map((s) => `<option value="${escape(s.id)}"${s.id === current ? " selected" : ""}>${escape(s.label)}</option>`).join("");
}

export function dealCard(d) {
  const pct = percentOff(d);
  const v = verdictLabel(d.verdict);
  return `<article class="card v${verdictRank(d.verdict)}">
  <p class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span><span class="verdict">${v}</span></p>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${pct}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="why">${escape(d.evidence)}</p>
  <p class="meta">Checked ${day(d.checked)} &middot; ${escape(d.source)}</p>
  <p class="go"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function listPage(all, shown, state, stats) {
  const cards = shown.length === 0
    ? '<p class="empty">No deal matches those filters. Clear the search or pick a wider discount band.</p>'
    : shown.map(dealCard).join("");
  const top = shown.slice(0, 3);
  const topLine = top.map((d, i) => `${i + 1}. ${escape(d.title)} — ${usd(d.price)} at ${escape(d.store)} (${percentOff(d)}% off)`).join("<br>");
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY &middot; CYBER MONDAY &middot; 27&ndash;30 NOV 2026</p>
  <h1>Lantern Deals</h1>
  <p class="sub">Real Black Friday deals, checked by hand on 27 Nov 2026. Every price was read at the store or in a deals source that names the store — with an honest verdict on whether it is really a deal.</p>
  <ul class="stats">
    <li><strong>${stats.count}</strong> deals checked</li>
    <li><strong>${usd(stats.totalSaved)}</strong> total savings</li>
    <li><strong>${stats.avgOff}%</strong> average cut</li>
    <li><strong>${stats.newLows}</strong> new lows</li>
  </ul>
  <p class="toppicks"><strong>Top picks right now:</strong><br>${topLine}</p>
</section>
<section class="controls" aria-label="Search and filters">
  <p class="control"><label>Search <input id="q" type="search" placeholder="Try AirPods, TV, Dyson&hellip;" value="${escape(state.q || "")}"></label></p>
  <p class="control"><label>Category <select id="category">${optionList(CATEGORIES, state.category || "All")}</select></label></p>
  <p class="control"><label>Store <select id="store">${optionList(STORES, state.store || "All")}</select></label></p>
  <p class="control"><label>Discount <select id="band">${bandOptions(DISCOUNT_BANDS, state.band || "any")}</select></label></p>
  <p class="control"><label>Sort by <select id="sort">${sortOptions(SORTS, state.sort || "off")}</select></label></p>
  <p class="count" id="count">${shown.length} of ${all.length} deals</p>
</section>
<section class="grid" id="grid">${cards}</section>
<p class="fine">Prices were checked ${day(all[0].checked)}. Stores change prices and sell out fast — confirm the price on the store page before you buy. Links open the product search at that store.</p>`;
}

export function dealPage(d, others) {
  const pct = percentOff(d);
  const compare = others.length === 0 ? "" : `<p class="compare"><strong>Same product elsewhere:</strong> ${others.map((o) => `${escape(o.store)} ${usd(o.price)} (${percentOff(o)}% off)`).join(" &middot; ")}</p>`;
  const note = d.note ? `<p class="note">${escape(d.note)}</p>` : "";
  return `<p><a href="#/">&larr; All ${escape(d.category)} deals</a></p>
<article class="detail">
  <p class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span><span class="verdict">${verdictLabel(d.verdict)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${pct}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pct}% off — ${usd(saved(d))} saved</dd>
    <dt>Verdict</dt><dd><strong>${verdictLabel(d.verdict)}</strong> — ${escape(d.evidence)}</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  ${compare}
  ${note}
  <p><a class="btn big" href="${escape(d.url)}" rel="noopener" target="_blank">Buy / view at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Link opens the product search at ${escape(d.store)}. Price checked ${day(d.checked)}; confirm it at checkout.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
