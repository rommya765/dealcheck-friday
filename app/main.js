// DealCheck Friday — app wiring: hash routes, search, category / store / discount filters and sorting.
//   #/            the finder (hero, toolbar, deal grid)
//   #/deal/<id>   one deal in detail
// window.__shotReady flips true once a view is on screen, for screenshot scripts.
import { deals, categories, stores, CHECKED_LABEL } from "./data.js";
import { filterDeals, gridHtml, dealPage, missingPage, percentOff } from "./views.js";

// Hero stats are computed from the data, never hard-coded, so they cannot drift from the deals.
const newLowCount = deals.filter((d) => d.verdict === "new-low").length;
const deepestCut = Math.max(...deals.map((d) => percentOff(d)));
const deepestDeal = deals.find((d) => percentOff(d) === deepestCut);

const app = document.getElementById("app");
const state = { query: "", category: "All", store: "All", minOff: 0, sort: "off" };

function toolbarHtml() {
  const chips = ["All", ...categories].map((c) => `<button class="chip${state.category === c ? " on" : ""}" data-cat="${c}">${c}</button>`).join("");
  const storeOpts = ["All", ...stores].map((s) => `<option${state.store === s ? " selected" : ""}>${s}</option>`).join("");
  return `<section class="hero">
    <h1>Black Friday deals we actually checked</h1>
    <p>${deals.length} real Black Friday &amp; Cyber Monday deals from Amazon, Best Buy, Walmart and Target — each with its store link, sale price, usual price, an honest verdict and when we checked it. ${CHECKED_LABEL}.</p>
    <div class="stats">
      <div class="stat">${deals.length}<small>deals checked</small></div>
      <div class="stat">${stores.length}<small>stores compared</small></div>
      <div class="stat">${deepestCut}%<small>deepest cut (${deepestDeal.title.split(" ").slice(0, 2).join(" ")})</small></div>
      <div class="stat">${newLowCount}<small>marked as new lows</small></div>
    </div>
  </section>
  <section class="toolbar" aria-label="Find a deal">
    <input type="search" id="q" placeholder="Search deals — try &quot;headphones&quot;, &quot;TV&quot;, &quot;LEGO&quot;…" value="${state.query.replace(/"/g, "&quot;")}" aria-label="Search deals">
    <div class="filters">${chips}</div>
    <div class="filters">
      <label>Store <select id="store">${storeOpts}</select></label>
      <label>Discount <select id="minoff">
        <option value="0">Any discount</option><option value="25">25% off or more</option>
        <option value="40">40% off or more</option><option value="50">50% off or more</option>
      </select></label>
      <label>Sort <select id="sort">
        <option value="off">Biggest % off</option><option value="saved">Most dollars saved</option>
        <option value="low">Price: low to high</option><option value="high">Price: high to low</option>
      </select></label>
      <span class="count" id="count"></span>
    </div>
  </section>
  <section id="results"></section>`;
}

function paintResults() {
  const shown = filterDeals(deals, state);
  document.getElementById("results").innerHTML = gridHtml(shown);
  document.getElementById("count").textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

function renderFinder() {
  document.title = "DealCheck Friday — Real Black Friday deals, checked";
  app.innerHTML = toolbarHtml();
  const q = document.getElementById("q");
  q.addEventListener("input", () => { state.query = q.value; paintResults(); });
  app.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
    state.category = b.dataset.cat;
    app.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b));
    paintResults();
  }));
  document.getElementById("store").addEventListener("change", (e) => { state.store = e.target.value; paintResults(); });
  document.getElementById("minoff").addEventListener("change", (e) => { state.minOff = Number(e.target.value); paintResults(); });
  document.getElementById("sort").addEventListener("change", (e) => { state.sort = e.target.value; paintResults(); });
  document.getElementById("minoff").value = String(state.minOff);
  document.getElementById("sort").value = state.sort;
  paintResults();
}

function render() {
  window.__shotReady = false;
  const m = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (m) {
    const found = deals.find((d) => d.id === decodeURIComponent(m[1]));
    document.title = found ? `${found.title} | DealCheck Friday` : "Not found | DealCheck Friday";
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    renderFinder();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
