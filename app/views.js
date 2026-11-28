// DealCheck Friday — rendering for the deal grid, filters and the single-deal page.
export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const savedUsd = (d) => Math.round((d.was - d.price) * 100) / 100;
export const checkedLabel = (iso) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";

export const VERDICTS = {
  "new-low": { label: "REAL DEAL · New low", cls: "v-new" },
  strong: { label: "REAL DEAL · Strong price", cls: "v-strong" },
  good: { label: "Good saving", cls: "v-good" },
  modest: { label: "Modest · routine sale", cls: "v-modest" },
};

export function filterDeals(deals, state) {
  const q = state.query.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.minOff > 0 && percentOff(d) < state.minOff) return false;
    return true;
  });
  if (state.sort === "off") out.sort((a, b) => percentOff(b) - percentOff(a));
  else if (state.sort === "saved") out.sort((a, b) => savedUsd(b) - savedUsd(a));
  else if (state.sort === "low") out.sort((a, b) => a.price - b.price);
  else if (state.sort === "high") out.sort((a, b) => b.price - a.price);
  return out;
}

export function dealCard(d) {
  const v = VERDICTS[d.verdict];
  return `<article class="card">
    <div class="card-top"><span class="badge ${v.cls}">${v.label}</span><span class="off">-${percentOff(d)}%</span></div>
    <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escapeHtml(d.title)}</a></h3>
    <p class="meta">${escapeHtml(d.store)} · ${escapeHtml(d.category)}</p>
    <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">save ${usd(savedUsd(d))}</span></p>
    <p class="note">${escapeHtml(d.note)}</p>
    <p class="checked">Checked ${checkedLabel(d.checked)} · Source: ${escapeHtml(d.source)}</p>
    <p class="actions"><a class="buy" href="${escapeHtml(d.url)}" rel="noopener">View at ${escapeHtml(d.store)}</a> <a class="more" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
  </article>`;
}

export function gridHtml(deals) {
  if (!deals.length) return `<p class="empty">No deals match those filters. Clear the search or lower the discount filter.</p>`;
  return `<div class="grid">${deals.map(dealCard).join("")}</div>`;
}

export function dealPage(d) {
  const v = VERDICTS[d.verdict];
  return `<p><a href="#/">&larr; All deals</a></p>
  <article class="detail">
    <span class="badge ${v.cls}">${v.label}</span>
    <h1>${escapeHtml(d.title)}</h1>
    <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">-${percentOff(d)}%</span></p>
    <p class="save-line">You save ${usd(savedUsd(d))} at ${escapeHtml(d.store)}.</p>
    <dl>
      <dt>Store</dt><dd>${escapeHtml(d.store)}</dd>
      <dt>Category</dt><dd>${escapeHtml(d.category)}</dd>
      <dt>Verdict</dt><dd>${v.label} — ${escapeHtml(d.note)}</dd>
      <dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd>
      <dt>Price read in</dt><dd>${escapeHtml(d.source)}</dd>
    </dl>
    <p><a class="buy big-buy" href="${escapeHtml(d.url)}" rel="noopener">View this deal at ${escapeHtml(d.store)}</a></p>
    <p class="fine">Prices were checked at the time shown and can change or sell out. Confirm the price on the store page before you pay.</p>
  </article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>That deal is no longer listed. <a href="#/">See all deals</a>.</p>`;
}
