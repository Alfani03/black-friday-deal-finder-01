// Lantern Deals: hash routing plus live search, filters and sorting.
// The deals live in data.js, so the site needs no network to show them;
// each deal links out to its store. Routes:
//   #/            the finder, with search and filters
//   #/deal/<id>   one deal, with its verdict and comparison
// window.__shotReady is false while a page renders and true once it is
// on screen, so a screenshot script knows when to capture.

import { CHECKED_LABEL, deals } from "./data.js";
import { applyFilters, sameProduct, totals } from "./filters.js";
import { dealCard, dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");
const stats = totals(deals);

const state = { q: "", category: "All", store: "All", band: "any", sort: "off" };

// Shareable filtered views: #/?store=Best+Buy&band=40&sort=save (also
// lets a screenshot show a filter visibly working). Unknown values are
// ignored, so a bad link just shows the full list.
function readHashState() {
  const query = location.hash.split("?")[1];
  if (!query) return;
  const params = new URLSearchParams(query);
  const q = params.get("q");
  const category = params.get("category");
  const store = params.get("store");
  const band = params.get("band");
  const sort = params.get("sort");
  if (q !== null) state.q = q;
  if (category && ["All", "Audio", "TV", "Laptop", "Phone", "Wearable", "Smart home", "Kitchen", "Home", "Toys", "Reading", "Tablet", "Computing"].includes(category)) state.category = category;
  if (store && ["All", "Amazon", "Best Buy", "Walmart", "Target"].includes(store)) state.store = store;
  if (band && ["any", "20", "40", "50"].includes(band)) state.band = band;
  if (sort && ["off", "save", "price", "az"].includes(sort)) state.sort = sort;
}

function wireControls() {
  const q = document.getElementById("q");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const band = document.getElementById("band");
  const sort = document.getElementById("sort");
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  if (!q || !grid) return;
  const refresh = () => {
    state.q = q.value;
    state.category = category.value;
    state.store = store.value;
    state.band = band.value;
    state.sort = sort.value;
    const shown = applyFilters(deals, state);
    grid.innerHTML = shown.length === 0
      ? '<p class="empty">No deal matches those filters. Clear the search or pick a wider discount band.</p>'
      : shown.map(dealCard).join("");
    count.textContent = `${shown.length} of ${deals.length} deals`;
  };
  q.addEventListener("input", refresh);
  category.addEventListener("change", refresh);
  store.addEventListener("change", refresh);
  band.addEventListener("change", refresh);
  sort.addEventListener("change", refresh);
}

function render() {
  window.__shotReady = false;
  readHashState();
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Lantern Deals`;
    app.innerHTML = found ? dealPage(found, sameProduct(deals, found)) : missingPage();
  } else {
    document.title = "Lantern Deals — Real Black Friday Deals, Checked 27 Nov 2026";
    const shown = applyFilters(deals, state);
    app.innerHTML = listPage(deals, shown, state, stats);
    wireControls();
  }
  const foot = document.getElementById("checked-line");
  if (foot) foot.textContent = `All ${deals.length} prices checked ${CHECKED_LABEL}. Prices change fast — confirm at the store.`;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
