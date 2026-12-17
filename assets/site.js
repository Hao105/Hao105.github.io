/* 搜尋列 */
const form = document.getElementById("search"), find = document.querySelector(".find");
function search(open) {
  form.hidden = !open;
  find.setAttribute("aria-expanded", open);
  open ? form.q.focus() : find.focus();
}
find.addEventListener("click", () => search(true));
form.querySelector(".shut").addEventListener("click", () => search(false));
form.addEventListener("keydown", e => { if (e.key === "Escape") search(false); });

/* 首頁精選：點右側刻度切換 */
const slides = [...document.querySelectorAll(".stack article")], dots = [...document.querySelectorAll(".dots button")];
dots.forEach((d, i) => d.addEventListener("click", () => {
  slides.forEach((s, k) => s.classList.toggle("on", k === i));
  dots.forEach((b, k) => k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
}));

/* 筆記頁：?category= ?tag= ?q= 篩選 */
const list = document.getElementById("list");
if (list) (async () => {
  const params = new URLSearchParams(location.search);
  const category = params.get("category"), tag = params.get("tag"), q = (params.get("q") || "").trim();
  if (!category && !tag && !q) return;
  let index = {};
  if (q) index = await fetch(list.dataset.index).then(r => r.json()).catch(() => ({}));
  const words = q.toLowerCase().split(/\s+/);
  let n = 0;
  for (const card of list.children) {
    const text = index[card.dataset.url] || card.textContent.toLowerCase();
    const hit = (!category || card.dataset.category === category)
      && (!tag || card.dataset.tags.split("|").includes(tag))
      && (!q || words.every(w => text.includes(w)));
    card.hidden = !hit;
    n += hit;
  }
  const name = q ? `「${q}」` : category || `#${tag}`;
  document.getElementById("heading").textContent = n ? `${name}，${n} 篇筆記` : `找不到 ${name} 的筆記`;
  document.getElementById("reset").hidden = false;
})();

/* GitHub 風格的 > [!WARNING] 提示框 */
const ALERTS = { NOTE: "補充", TIP: "技巧", IMPORTANT: "重點", WARNING: "注意", CAUTION: "小心" };
document.querySelectorAll(".prose blockquote > p:first-child").forEach(p => {
  const m = p.innerHTML.match(/^\s*\[!(\w+)\]\s*(<br\s*\/?>)?\s*/);
  if (!m || !ALERTS[m[1]]) return;
  p.innerHTML = p.innerHTML.slice(m[0].length);
  p.parentElement.dataset.alert = ALERTS[m[1]];
});

/* ```mermaid 流程圖，只有文章用到時才載入 */
const charts = [...document.querySelectorAll(".prose code.language-mermaid, .prose .language-mermaid code")];
if (charts.length) import("https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs").then(async ({ default: mermaid }) => {
  mermaid.initialize({ startOnLoad: false, theme: "neutral", fontFamily: '"Noto Sans TC", sans-serif' });
  await document.fonts.ready;
  for (const [i, code] of charts.entries()) {
    try {
      const { svg } = await mermaid.render("chart" + i, code.textContent);
      const box = document.createElement("div");
      box.className = "chart";
      box.innerHTML = svg;
      (code.closest("div.language-mermaid") || code.closest("pre")).replaceWith(box);
    } catch (e) { console.warn("mermaid", e); }
  }
}).catch(e => console.warn("mermaid", e));
