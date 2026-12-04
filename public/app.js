import { T } from "./i18n.js";
import "./scenes.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SERVICES = [["classic", "i-scissors", 150, 30], ["fade", "i-razor", 200, 45], ["beard", "i-beard", 120, 25], ["combo", "i-combo", 280, 60], ["kids", "i-kid", 120, 30], ["facial", "i-face", 180, 35]];
const STYLES = [["gal.1","g1"],["gal.2","g2"],["gal.3","g3"],["gal.4","g4"],["gal.5","g5"],["gal.6","g6"]];
let lang; try { lang = localStorage.getItem("lang"); } catch {}
if (lang !== "ar" && lang !== "en") lang = (navigator.language || "en").startsWith("ar") ? "ar" : "en";
const t = (k, v = {}) => (T[lang][k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? "");
const num = (n) => (lang === "ar" ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n));

function render() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $$("[data-i]").forEach((el) => (el.textContent = t(el.dataset.i)));
  $$("[data-i-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.iAria)));
  $("#lang").textContent = t("lang"); document.title = lang === "ar" ? "فيد لاب للحلاقة | احجز أونلاين (تجريبي)" : "Fade Lab Barbershop | Book online (demo)";
  $("#svc-cards").innerHTML = SERVICES.map(([k, ic, p, d]) => `<li class="row reveal in"><h3>${t("svc." + k)}</h3><p>${t("svc." + k + ".d")}</p><div class="pr">${num(p)} ${t("cur")}<small>${num(d)} ${t("svc.min")}</small></div></li>`).join("");
  $("#gallery").innerHTML = STYLES.map(([k, im], i) => `<figure class="tile reveal in"><img src="img/${im}.jpg" alt="${t(k)}" loading="lazy" width="1300" height="866"><span>${t(k)}</span></figure>`).join("");
  $("#badge-t").textContent = t("badge");
  $("#marq").innerHTML = [0, 1].map(() => ["Fades", "Beard", "Hot towel", "Classic", "Line-ups", "Razor"].map((w, i) => `<span class="${i % 2 ? "f" : ""}">${lang === "ar" ? ["فيد", "دقن", "فوطة سخنة", "كلاسيك", "خطوط", "موس"][i] : w}</span><span class="f">✦</span>`).join("")).join("");
  nextFree(); document.dispatchEvent(new Event("rendered"));
  const sel = $("#service"), cur = sel.value; sel.innerHTML = SERVICES.map(([k, , p]) => `<option value="${k}">${t("svc." + k)} (${num(p)} ${t("cur")})</option>`).join(""); if (cur) sel.value = cur;
  $$("[data-count]").forEach((el) => { if (el.dataset.done) el.textContent = fmt(el, +el.dataset.count); });
  if ($("#day").value) loadSlots(); else $("#slots").innerHTML = `<p class="hint">${t("f.pick")}</p>`;
}
const fmt = (el, v) => num((+el.dataset.dec ? v.toFixed(1) : Math.round(v).toLocaleString("en")) + (el.dataset.suffix || ""));

// language / theme / nav
$("#lang").onclick = () => { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("lang", lang); } catch {} render(); };
$("#theme").onclick = () => { const d = document.documentElement; const n = d.dataset.theme === "light" ? "dark" : "light"; d.dataset.theme = n; try { localStorage.setItem("theme", n); } catch {} };
const burger = $("#burger"), menu = $("#menu");
burger.onclick = () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
$$("#menu a").forEach((a) => (a.onclick = () => { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));
addEventListener("scroll", () => {
  const h = document.documentElement; $("#nav").classList.toggle("scrolled", scrollY > 10);
  $("#progress").style.width = (scrollY / (h.scrollHeight - innerHeight)) * 100 + "%"; $("#totop").classList.toggle("show", scrollY > 600);
}, { passive: true });
$("#totop").onclick = () => scrollTo({ top: 0 });

// reveal + counters
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
$$(".reveal").forEach((el) => io.observe(el));
const co = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return; const el = e.target, to = +el.dataset.count, s = performance.now(); co.unobserve(el);
  (function f(n) { const p = Math.min((n - s) / 1400, 1), v = to * (1 - Math.pow(1 - p, 3)); el.textContent = fmt(el, v); if (p < 1) requestAnimationFrame(f); else el.dataset.done = 1; })(s);
}), { threshold: .6 });
$$("[data-count]").forEach((el) => co.observe(el));

// booking
const day = $("#day"), slotsEl = $("#slots"), msg = $("#msg"); let slot = "";
const iso = (d) => d.toISOString().slice(0, 10); const today = new Date(); day.min = iso(today); day.max = iso(new Date(+today + 60 * 864e5));
async function loadSlots() {
  slot = ""; if (!day.value) return; slotsEl.innerHTML = `<p class="hint">${t("f.loading")}</p>`;
  try {
    const r = await (await fetch("/api/slots?date=" + day.value)).json();
    const now = new Date(), isToday = day.value === iso(now);
    const list = r.slots.map((s) => ({ ...s, free: s.free && !(isToday && +s.time.slice(0, 2) <= now.getHours()) }));
    slotsEl.innerHTML = list.some((s) => s.free) ? list.map((s) => `<button type="button" class="slot" role="radio" aria-checked="false" data-t="${s.time}" ${s.free ? "" : "disabled"}>${num(s.time)}</button>`).join("") : `<p class="hint">${t("f.none")}</p>`;
  } catch { slotsEl.innerHTML = `<p class="hint">${t("f.err.generic")}</p>`; }
}
day.onchange = loadSlots;
slotsEl.onclick = (e) => { const b = e.target.closest(".slot"); if (!b || b.disabled) return; slot = b.dataset.t; $$(".slot").forEach((x) => x.setAttribute("aria-checked", x === b)); };
$("#form").onsubmit = async (e) => {
  e.preventDefault(); const f = e.target; msg.className = ""; msg.textContent = "";
  const bad = (k) => { msg.className = "err"; msg.textContent = t("f.err." + k); return false; };
  $$("input,select", f).forEach((x) => x.classList.remove("bad"));
  if (f.name.value.trim().length < 2) { f.name.classList.add("bad"); return bad("name"); }
  if (f.phone.value.replace(/\D/g, "").length < 8) { f.phone.classList.add("bad"); return bad("phone"); }
  if (!f.day.value) { f.day.classList.add("bad"); return bad("date"); }
  if (!slot) return bad("time");
  const btn = $("#submit"); btn.disabled = true;
  try {
    const r = await fetch("/api/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: f.name.value, phone: f.phone.value, service: f.service.value, day: f.day.value, slot, notes: f.notes.value, website: f.website.value, lang }) });
    if (r.ok) { msg.className = "ok"; msg.textContent = t("f.ok", { date: num(f.day.value), time: num(slot) }); f.reset(); slotsEl.innerHTML = `<p class="hint">${t("f.pick")}</p>`; slot = ""; }
    else { const k = (await r.json().catch(() => ({}))).error; if (k === "taken") { bad("taken"); loadSlots(); } else bad(k === "rate" ? "rate" : "generic"); }
  } catch { bad("generic"); } finally { btn.disabled = false; }
};
render();

// next free chair
async function nextFree() {
  const el = $("#next-v"); const now = new Date();
  try {
    for (let d = 0; d < 3; d++) {
      const dt = new Date(+now + d * 864e5), ds = iso(dt);
      const r = await (await fetch("/api/slots?date=" + ds)).json();
      const f = r.slots.find((s) => s.free && !(d === 0 && +s.time.slice(0, 2) <= now.getHours()));
      if (f) { el.textContent = (d === 0 ? t("today") : d === 1 ? t("tomorrow") : ds) + " · " + num(f.time); return; }
    }
    el.textContent = t("nonext");
  } catch { el.textContent = t("nonext"); }
}
// parallax
const par = $$("[data-par]"); let tick = false;
addEventListener("scroll", () => { if (tick || matchMedia("(prefers-reduced-motion:reduce)").matches) return; tick = true; requestAnimationFrame(() => { par.forEach((el) => { const r = el.parentElement.getBoundingClientRect(); const off = (r.top + r.height / 2 - innerHeight / 2) * +el.dataset.par; el.style.translate = `0 ${off.toFixed(1)}px`; }); tick = false; }); }, { passive: true });
// quotes
let qi = 0; const qs = $$(".q"), dots = $$("#dots button");
const show = (i) => { qi = i; qs.forEach((q, k) => q.classList.toggle("on", k === i)); dots.forEach((d, k) => d.classList.toggle("on", k === i)); };
dots.forEach((d, k) => (d.onclick = () => { show(k); clearInterval(qt); }));
let qt = setInterval(() => show((qi + 1) % qs.length), 6000);
// magnetic button
$$(".mag").forEach((b) => { b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .15}px,${(e.clientY - r.top - r.height / 2) * .25}px)`; }); b.addEventListener("pointerleave", () => (b.style.transform = "")); });
