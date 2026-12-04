const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
async function load() {
  const r = await fetch("/api/admin/bookings"); if (!r.ok) return false;
  const { bookings } = await r.json(); $("#login").hidden = true; $("#panel").hidden = false;
  $("#count").textContent = `${bookings.length} booking${bookings.length === 1 ? "" : "s"}`;
  $("#rows").innerHTML = bookings.map((b) => `<tr><td>${esc(b.day)}</td><td>${esc(b.slot)}</td><td>${esc(b.name)}</td><td>${esc(b.phone)}</td><td>${esc(b.service)}</td><td>${esc(b.notes)}</td><td><button class="del" data-id="${b.id}">Delete</button></td></tr>`).join("") || `<tr><td colspan="7">No bookings yet.</td></tr>`;
  return true;
}
$("#login").onsubmit = async (e) => {
  e.preventDefault(); $("#err").textContent = "";
  const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: $("#pw").value }) });
  if (r.ok) load(); else $("#err").textContent = r.status === 429 ? "Too many attempts. Wait 15 minutes." : r.status === 503 ? "Admin is not configured." : "Wrong password.";
};
$("#rows").onclick = async (e) => { const b = e.target.closest(".del"); if (!b) return; await fetch("/api/admin/bookings/" + b.dataset.id, { method: "DELETE" }); load(); };
$("#out").onclick = async () => { await fetch("/api/admin/logout", { method: "POST" }); location.reload(); };
load();
