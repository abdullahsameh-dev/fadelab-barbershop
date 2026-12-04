import { T } from "./i18n.js";
import { PRODUCTS } from "./products.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const L = () => (document.documentElement.lang === "ar" ? "ar" : "en");
const tt = (k) => T[L()][k] ?? T.en[k] ?? k;
const num = (n) => (L() === "ar" ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n));
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

/* ---- shelf (product wheel) ---- */
const wheel = $("#wheel"), N = PRODUCTS.length, STEP = 20;
wheel.innerHTML = PRODUCTS.map((p, i) => `<div class="prod" style="--i:${i}"><div class="fl" style="animation-delay:${-i * 1.1}s">${p.svg}</div></div>`).join("");
$("#sdots").innerHTML = PRODUCTS.map((_, i) => `<button aria-label="${i + 1}"></button>`).join("");
const shelf = $("#shelf"), pin = $(".shelf-pin");
let cur = -1;
function setCur(i) {
  if (i === cur) return; cur = i;
  wheel.style.setProperty("--cur", i); pin.style.setProperty("--sbg", PRODUCTS[i].bg);
  $$("#sdots button").forEach((b, k) => b.classList.toggle("on", k === i));
  $$(".prod").forEach((p, k) => p.classList.toggle("act", k === i));
  $(".shelf-info").classList.remove("in"); void $(".shelf-info").offsetWidth;
  fillShelf(); $(".shelf-info").classList.add("in");
}
function fillShelf() {
  if (cur < 0) return; const p = PRODUCTS[cur];
  $("#sh-name").textContent = tt("pr." + p.k); $("#sh-desc").textContent = tt("pr." + p.k + ".d");
  $("#sh-price").textContent = num(p.p) + " " + tt("cur") + " · " + tt("instore");
  $("#ring2-t").textContent = tt("ring2").repeat(2);
}
$$("#sdots button").forEach((b, k) => (b.onclick = () => { const h = shelf.offsetHeight - innerHeight, top = shelf.offsetTop; scrollTo({ top: top + (h * (k + .5)) / N }); }));

/* ---- story (3D pole) ---- */
const story = $("#story"), steps = $$(".step"), spin = { v: 0 };
const BG = ["#0b0a09", "#10241b", "#2a1219"];
let three = null;
async function initPole() {
  const cv = $("#pole");
  try {
    const THREE = await import("./vendor/three.module.min.js");
    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 100); cam.position.set(0, -.4, 21);
    scene.add(new THREE.AmbientLight(0xffffff, .9));
    const key = new THREE.DirectionalLight(0xffe2b0, 2.4); key.position.set(4, 5, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fa8ff, 1.6); rim.position.set(-6, 1, -3); scene.add(rim);
    const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
    const cols = ["#f4efe6", "#c0392b", "#f4efe6", "#1f4e9c"]; const w = 64;
    for (let k = -6; k < 12; k++) { g.fillStyle = cols[((k % 4) + 4) % 4]; g.beginPath(); g.moveTo(k * w, 0); g.lineTo(k * w + w, 0); g.lineTo(k * w + w - 256, 256); g.lineTo(k * w - 256, 256); g.fill(); }
    const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 3); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const grp = new THREE.Group(); scene.add(grp);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 6, 64, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: .25, metalness: .05 })); grp.add(body);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 6.04, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .14, roughness: .05, metalness: 0, clearcoat: 1 })); grp.add(glass);
    const gold = new THREE.MeshStandardMaterial({ color: 0xc9a35c, metalness: .9, roughness: .25 });
    const cap = (y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, .5, 64), gold); m.position.y = y; grp.add(m); const r = new THREE.Mesh(new THREE.TorusGeometry(1.2, .08, 16, 64), gold); r.rotation.x = Math.PI / 2; r.position.y = y + (y > 0 ? -.25 : .25); grp.add(r); };
    cap(3.25); cap(-3.25);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(.95, 48, 32), new THREE.MeshStandardMaterial({ color: 0xfff2d2, emissive: 0xffd58a, emissiveIntensity: .8, roughness: .3 })); orb.position.y = 4.1; grp.add(orb);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.5, .8, .5, 32), gold); base.position.y = -3.75; grp.add(base);
    const light = new THREE.PointLight(0xffd58a, 14, 12); light.position.set(0, 4.1, 1.6); scene.add(light);
    const size = () => { const r = cv.parentElement.getBoundingClientRect(); const w2 = cv.clientWidth, h2 = cv.clientHeight; renderer.setSize(w2, h2, false); cam.aspect = w2 / h2; cam.updateProjectionMatrix(); };
    size(); addEventListener("resize", size);
    let vis = true; new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(story);
    let t0 = performance.now(), sm = 0;
    (function loop(now) {
      requestAnimationFrame(loop); if (!vis && !reduce) return;
      const p = progress(story); sm += (p - sm) * .08;
      const dt = (now - t0) / 1000; t0 = now;
      grp.rotation.y = sm * Math.PI * 3 + now * .0002; grp.rotation.z = -.32 + sm * .5 + Math.sin(now * .0006) * .02; grp.rotation.x = .12;
      grp.position.y = Math.sin(now * .0012) * .12; tex.offset.y = -(now * .00012 + sm * 3); 
      renderer.render(scene, cam);
    })(performance.now());
    cv.classList.add("ready");
  } catch (e) { cv.style.display = "none"; story.classList.add("nogl"); }
}
initPole();

/* ---- scroll driver ---- */
let tick = false;
function update() {
  tick = false;
  // story
  const p = progress(story), si = Math.min(2, Math.floor(p * 3 * .999));
  steps.forEach((s, k) => s.classList.toggle("on", k === si));
  $(".story-pin").style.setProperty("--sbg", BG[si]); $("#sprog").style.width = p * 100 + "%";
  $("#ring-t").parentNode.parentNode.style.transform = `translate(-50%,-50%) rotate(${p * 200}deg)`;
  // shelf
  const sp = progress(shelf); setCur(Math.min(N - 1, Math.floor(sp * N * .999)));
  pin.querySelector(".ring2").style.transform = `translate(-50%,-50%) rotate(${-sp * 160}deg)`;
}
addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
addEventListener("resize", update);
const refresh = () => { $("#ring-t").textContent = tt("ring").repeat(2); fillShelf(); };
document.addEventListener("rendered", refresh); refresh(); update();
