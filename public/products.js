// Illustrated product cut-outs (SVG). Original artwork for the demo.
const defs = `<defs>
<linearGradient id="gM" x1="0" x2="1"><stop offset="0" stop-color="#8d949c"/><stop offset=".25" stop-color="#f4f6f8"/><stop offset=".55" stop-color="#b4bac1"/><stop offset="1" stop-color="#6d747c"/></linearGradient>
<linearGradient id="gG" x1="0" x2="1"><stop offset="0" stop-color="#8a6a2c"/><stop offset=".3" stop-color="#f0d58f"/><stop offset=".6" stop-color="#c9a35c"/><stop offset="1" stop-color="#7a5a22"/></linearGradient>
<linearGradient id="gK" x1="0" x2="1"><stop offset="0" stop-color="#0c0c0d"/><stop offset=".3" stop-color="#3a3a3e"/><stop offset=".55" stop-color="#17171a"/><stop offset="1" stop-color="#050505"/></linearGradient>
<linearGradient id="gW" x1="0" x2="1"><stop offset="0" stop-color="#4a2a15"/><stop offset=".35" stop-color="#9a6234"/><stop offset=".7" stop-color="#5e3418"/><stop offset="1" stop-color="#2d170a"/></linearGradient>
<linearGradient id="gA" x1="0" x2="1"><stop offset="0" stop-color="#7a3a08"/><stop offset=".3" stop-color="#e9962a"/><stop offset=".65" stop-color="#b9661a"/><stop offset="1" stop-color="#5e2c05"/></linearGradient>
<linearGradient id="gC" x1="0" x2="1"><stop offset="0" stop-color="#d9c9a8"/><stop offset=".4" stop-color="#fbf3e0"/><stop offset="1" stop-color="#bba988"/></linearGradient>
</defs>`;
const tin = `<svg viewBox="0 0 200 200">${defs}
<ellipse cx="100" cy="170" rx="70" ry="12" fill="#0003"/>
<path d="M30 95v62c0 11 31 19 70 19s70-8 70-19V95z" fill="url(#gK)"/>
<path d="M30 95v18c0 11 31 19 70 19s70-8 70-19V95z" fill="url(#gG)" opacity=".95"/>
<ellipse cx="100" cy="95" rx="70" ry="19" fill="url(#gG)"/>
<ellipse cx="100" cy="93" rx="60" ry="15" fill="url(#gK)"/>
<ellipse cx="100" cy="91" rx="52" ry="12" fill="none" stroke="#c9a35c" stroke-width="1.2"/>
<text x="100" y="97" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="17" font-style="italic" fill="#e6c88a">Fade Lab</text>
<text x="100" y="152" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="15" fill="#e6c88a" letter-spacing="3">POMADE</text>
<path d="M44 108c0 30 4 50 6 60" stroke="#fff4" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`;
const razor = `<svg viewBox="0 0 200 200">${defs}
<ellipse cx="100" cy="176" rx="64" ry="7" fill="#0003"/>
<g transform="rotate(-38 100 100)">
<path d="M22 86h96c8 0 14 4 14 14s-6 14-14 14H22z" fill="url(#gM)"/>
<path d="M30 91h86" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="M22 112h96" stroke="#0004" stroke-width="2"/>
<path d="M118 82l36-6c6-1 10 4 10 10v28c0 6-4 11-10 10l-36-6z" fill="url(#gW)"/>
<path d="M126 88l30-5" stroke="#fff3" stroke-width="3" stroke-linecap="round"/>
<circle cx="122" cy="100" r="7" fill="url(#gG)"/><circle cx="122" cy="100" r="2.4" fill="#5a431a"/>
<path d="M158 76l22-4c4 0 6 3 6 6v44c0 3-2 6-6 6l-22-4z" fill="url(#gW)"/></g></svg>`;
const clip = `<svg viewBox="0 0 200 200">${defs}
<ellipse cx="100" cy="182" rx="40" ry="6" fill="#0003"/>
<path d="M62 62h76l8 112c0 6-4 10-10 10H64c-6 0-10-4-10-10z" fill="url(#gK)"/>
<path d="M70 74h8l4 98" stroke="#fff3" stroke-width="5" stroke-linecap="round" fill="none"/>
<rect x="58" y="108" width="84" height="12" fill="url(#gG)"/>
<rect x="88" y="132" width="24" height="26" rx="12" fill="#222" stroke="#c9a35c" stroke-width="2"/><rect x="95" y="138" width="10" height="14" rx="5" fill="#c9a35c"/>
<path d="M66 62V44h68v18z" fill="url(#gM)"/>
<path d="M66 44V22h68v22z" fill="#d4d8dc"/><path d="M66 22h68" stroke="#fff" stroke-width="2"/>
<path d="M68 22v-8h4v8h6v-8h4v8h6v-8h4v8h6v-8h4v8h6v-8h4v8h6v-8h4v8h6v-8h4v8" stroke="#8d949c" stroke-width="1" fill="url(#gM)"/></svg>`;
const sc = `<svg viewBox="0 0 200 200">${defs}
<ellipse cx="100" cy="184" rx="50" ry="6" fill="#0003"/>
<g transform="rotate(8 100 100)">
<path d="M96 104L76 14c-1-4 3-6 6-3l26 82z" fill="url(#gM)"/><path d="M104 104L124 14c1-4-3-6-6-3L92 93z" fill="url(#gM)" opacity=".92"/>
<path d="M82 18l16 70" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>
<circle cx="100" cy="104" r="5" fill="url(#gG)"/>
<path d="M96 108c-12 8-34 18-40 40-6 22 14 32 28 24 14-8 12-30 16-64z" fill="none"/>
<circle cx="72" cy="150" r="22" fill="none" stroke="url(#gG)" stroke-width="10"/><circle cx="128" cy="150" r="22" fill="none" stroke="url(#gG)" stroke-width="10"/>
<path d="M92 112l-14 20M108 112l14 20" stroke="url(#gM)" stroke-width="8" stroke-linecap="round"/></g></svg>`;
const oil = `<svg viewBox="0 0 200 200">${defs}
<ellipse cx="100" cy="182" rx="42" ry="6" fill="#0003"/>
<rect x="76" y="14" width="48" height="30" rx="6" fill="url(#gK)"/><path d="M76 24h48M76 32h48" stroke="#fff2"/>
<rect x="88" y="44" width="24" height="14" fill="url(#gG)"/>
<path d="M70 70c0-8 8-12 18-12h24c10 0 18 4 18 12v100c0 8-6 12-14 12H84c-8 0-14-4-14-12z" fill="url(#gA)"/>
<path d="M80 74v92" stroke="#fff6" stroke-width="6" stroke-linecap="round"/>
<rect x="76" y="100" width="48" height="52" rx="3" fill="url(#gC)"/>
<text x="100" y="122" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="11" font-style="italic" fill="#2b1a0a">Fade Lab</text>
<text x="100" y="138" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" fill="#2b1a0a" letter-spacing="1.5">BEARD OIL</text><path d="M84 144h32" stroke="#2b1a0a" stroke-opacity=".5"/></svg>`;
export const PRODUCTS = [
  { k: "pomade", svg: tin, p: 180, bg: "#7a2e1c" },
  { k: "razor", svg: razor, p: 450, bg: "#173a52" },
  { k: "clip", svg: clip, p: 1400, bg: "#1f4332" },
  { k: "scis", svg: sc, p: 650, bg: "#47284f" },
  { k: "oil", svg: oil, p: 220, bg: "#5a4316" },
];
