import { T } from "./i18n.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SERVICES = [["classic", "i-scissors", 150, 30], ["fade", "i-razor", 200, 45], ["beard", "i-beard", 120, 25], ["combo", "i-combo", 280, 60], ["kids", "i-kid", 120, 30], ["facial", "i-face", 180, 35]];
const STYLES = [["gal.1", "linear-gradient(135deg,#2b2b36,#6b5b3a)", "i-razor"], ["gal.2", "linear-gradient(135deg,#1f3a4d,#4d8fa8)", "i-scissors"], ["gal.3", "linear-gradient(135deg,#4a1f2e,#b8576f)", "i-combo"], ["gal.4", "linear-gradient(135deg,#2e2a1f,#8a7a4a)", "i-beard"], ["gal.5", "linear-gradient(135deg,#1c1c1c,#5a5a5a)", "i-razor"], ["gal.6", "linear-gradient(135deg,#1f3d2b,#5fa57a)", "i-scissors"]];
let lang; try { lang = localStorage.getItem("lang"); } catch {}
if (lang !== "ar" && lang !== "en") lang = (navigator.language || "en").startsWith("ar") ? "ar" : "en";
const t = (k, v = {}) => (T[lang][k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? "");
const num = (n) => (lang === "ar" ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n));

function render() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $$("[data-i]").forEach((el) => (el.textContent = t(el.dataset.i)));
  $$("[data-i-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.iAria)));
  $("#lang").textContent = t("lang"); document.title = lang === "ar" ? "فيد لاب للحلاقة | احجز أونلاين (تجريبي)" : "Fade Lab Barbershop | Book online (demo)";
  $("#svc-cards").innerHTML = SERVICES.map(([k, ic, p, d]) => `<article class="card reveal in"><svg><use href="#${ic}"/></svg><h3><span>${t("svc." + k)}</span><span class="price">${num(p)} ${t("cur")}</span></h3><p>${t("svc." + k + ".d")}</p><span class="dur">${num(d)} ${t("svc.min")}</span></article>`).join("");
  $("#gallery").innerHTML = STYLES.map(([k, g, ic]) => `<div class="tile reveal in" style="--g:${g}"><svg><use href="#${ic}"/></svg><span>${t(k)}</span></div>`).join("");
  const sel = $("#service"), cur = sel.value; sel.innerHTML = SERVICES.map(([k, , p]) => `<option value="${k}">${t("svc." + k)} (${num(p)} ${t("cur")})</option>`).join(""); if (cur) sel.value = cur;
  $$("[data-count]").forEach((el) => { if (el.dataset.done) el.textContent = fmt(el, +el.dataset.count); });
  if ($("#day").value) loadSlots(); else $("#slots").innerHTML = `<p class="hint">${t("f.pick")}</p>`;
  $$(".card").forEach((c) => c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }));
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
