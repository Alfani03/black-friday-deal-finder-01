// Filtering and sorting for Lantern Deals. Pure functions over the deal
// list, so the list page and the detail page share exactly one rule set.

export const CATEGORIES = [
  "All",
  "Audio",
  "TV",
  "Laptop",
  "Phone",
  "Wearable",
  "Smart home",
  "Kitchen",
  "Home",
  "Toys",
  "Reading",
  "Tablet",
  "Computing",
];

export const STORES = ["All", "Amazon", "Best Buy", "Walmart", "Target"];

export const DISCOUNT_BANDS = [
  { id: "any", label: "Any discount", min: 0 },
  { id: "20", label: "20% off or more", min: 20 },
  { id: "40", label: "40% off or more", min: 40 },
  { id: "50", label: "50% off or more", min: 50 },
];

export const SORTS = [
  { id: "off", label: "Biggest % off" },
  { id: "save", label: "Biggest $ saving" },
  { id: "price", label: "Lowest price" },
  { id: "az", label: "Name A to Z" },
];

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function verdictLabel(v) {
  if (v === "new-low") return "NEW LOW";
  if (v === "strong") return "STRONG DEAL";
  return "ROUTINE CUT";
}

export function verdictRank(v) {
  if (v === "new-low") return 0;
  if (v === "strong") return 1;
  return 2;
}

// Apply search text, category, store and discount band, then sort.
export function applyFilters(all, state) {
  const q = (state.q || "").trim().toLowerCase();
  const band = DISCOUNT_BANDS.find((b) => b.id === state.band) || DISCOUNT_BANDS[0];
  let out = all.filter((d) => {
    if (state.category && state.category !== "All" && d.category !== state.category) return false;
    if (state.store && state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < band.min) return false;
    if (q && `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  const byOff = (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a);
  const bySave = (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a);
  const byPrice = (a, b) => a.price - b.price;
  const byAz = (a, b) => a.title.localeCompare(b.title);
  if (state.sort === "save") out = out.slice().sort(bySave);
  else if (state.sort === "price") out = out.slice().sort(byPrice);
  else if (state.sort === "az") out = out.slice().sort(byAz);
  else out = out.slice().sort(byOff);
  return out;
}

// Same product at another store, for the "compare" line on a deal page.
export function sameProduct(all, deal) {
  return all.filter((d) => d.id !== deal.id && d.title === deal.title);
}

export function totals(all) {
  const sum = all.reduce((acc, d) => acc + saved(d), 0);
  const pcts = all.map(percentOff);
  const avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
  return {
    count: all.length,
    totalSaved: Math.round(sum),
    avgOff: avg,
    newLows: all.filter((d) => d.verdict === "new-low").length,
    biggestSave: Math.max.apply(null, all.map(saved)),
  };
}
