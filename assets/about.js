{
const root = document.documentElement, $ = id => document.getElementById(id);
const moving = () => root.classList.contains("motion");

/* 個人資料電文：動態開啟時自動來回切換，手動按過就停止自動切換 */
const msg = $("msg"), swap = $("swap");
let manual = false;
function toggle() {
  swap.textContent = msg.classList.toggle("is-mx") ? "轉回 SWIFT MT 格式" : "轉成 ISO 20022 格式";
}
swap.addEventListener("click", () => { manual = true; toggle(); });
setTimeout(() => { if (!manual) toggle(); }, 1600);
setInterval(() => { if (!manual && moving() && !document.hidden) toggle(); }, 5000);

/* 電文流：同一筆資料在中線左側是 MT，右側是對應的 ISO 20022 */
const PAIRS = [["MT103", "pacs.008"], ["MT202", "pacs.009"], ["MT940", "camt.053"],
  [":20:", "<MsgId>"], [":32A:", "<IntrBkSttlmAmt>"], [":50K:", "<Dbtr>"], [":52A:", "<DbtrAgt>"],
  [":57A:", "<CdtrAgt>"], [":59:", "<Cdtr>"], [":70:", "<RmtInf>"], [":71A:", "<ChrgBr>"]];
const cv = $("stream"), cx = cv.getContext("2d");
let W, H, size, lanes = [], visible = true, last = 0, raf = 0;
function layout() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  size = W < 800 ? 15 : 20;
  const n = Math.max(3, Math.floor(H / (size * 2.3))), gap = size * (W < 800 ? 12 : 15);
  lanes = Array.from({ length: n }, (_, i) => {
    const count = Math.ceil(W / gap) + 2;
    return { y: (i + .5) * H / n, speed: 38 + (i * 29) % 47, span: count * gap,
      items: Array.from({ length: count }, (_, k) => ({ x: k * gap + (i * 97) % gap - gap, p: PAIRS[(i * 4 + k * 3) % PAIRS.length] })) };
  });
  draw();
}
function draw() {
  cx.clearRect(0, 0, W, H);
  cx.font = "500 " + size + 'px "IBM Plex Mono", monospace';
  cx.textBaseline = "middle";
  const gate = W / 2, cut = size * .35;
  for (const side of [0, 1]) {
    cx.save(); cx.beginPath();
    side ? cx.rect(gate + cut, 0, W, H) : cx.rect(0, 0, gate - cut, H);
    cx.clip(); cx.fillStyle = side ? "#cdeedd" : "#ffd24a";
    for (const l of lanes) for (const t of l.items) cx.fillText(t.p[side], t.x, l.y);
    cx.restore();
  }
  cx.fillStyle = "#fff"; cx.fillRect(gate - 1, 0, 2, H);
}
function frame(t) {
  raf = 0;
  const dt = Math.min((t - last) / 1000, .05); last = t;
  for (const l of lanes) for (const it of l.items) {
    it.x += l.speed * dt;
    if (it.x > W) it.x -= l.span;
  }
  draw(); play();
}
function play() { if (!raf && moving() && visible) raf = requestAnimationFrame(frame); }
new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); }).observe(cv);
new ResizeObserver(layout).observe(cv);
document.fonts.ready.then(draw);

/* 大字隨捲動滑入，到畫面中段時定位 */
const drifts = [...document.querySelectorAll(".case .big, .now h3, .job h3, .work h3")];
drifts.forEach(el => { el.dataset.drift = el.closest(".right") ? -1 : 1; });
let ticking = false;
function drift() {
  ticking = false;
  const vh = innerHeight, narrow = innerWidth <= 800;
  const tops = drifts.map(el => el.parentElement.getBoundingClientRect().top);
  drifts.forEach((el, i) => {
    const p = moving() ? Math.min(1, Math.max(0, (tops[i] / vh - .5) / .5)) : 0;
    const dir = narrow ? 1 : +el.dataset.drift;
    el.style.transform = p ? "translateX(" + dir * p * p * innerWidth * .3 + "px)" : "";
  });
}
function queue() { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
drift();

/* 標題揭開、數字跑動：各一次 */
function count(el) {
  const end = +el.textContent, t0 = performance.now();
  (function step(t) {
    const k = moving() ? Math.min(1, Math.max(0, (t - t0) / 1400)) : 1;
    el.textContent = String(Math.round(end * (1 - (1 - k) ** 4))).padStart(String(end).length, "0");
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  seen.unobserve(e.target);
  if (e.target.matches("h2")) e.target.classList.remove("wait");
  else if (moving()) count(e.target);
}), { rootMargin: "0px 0px -10% 0px" });
document.querySelectorAll("h2").forEach(h => { h.classList.add("wait"); seen.observe(h); });
document.querySelectorAll(".big").forEach(b => { if (/^\d+$/.test(b.textContent)) seen.observe(b); });

/* 暫停／播放 */
const btn = $("motion");
const label = () => { btn.textContent = moving() ? "暫停動畫" : "播放動畫"; };
btn.addEventListener("click", () => {
  root.classList.toggle("motion");
  try { localStorage.setItem("motion", moving() ? "on" : "off"); } catch {}
  label(); drift(); last = performance.now(); play();
});
label();
}
