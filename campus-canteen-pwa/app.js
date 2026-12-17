const products = [
  [1,"Veg Sandwich",45,"🥪","Snacks"], [2,"Masala Dosa",60,"🥞","Meals"],
  [3,"Veg Puff",25,"🥐","Snacks"], [4,"Lemon Juice",30,"🍋","Drinks"],
  [5,"Paneer Roll",55,"🌯","Snacks"], [6,"Tea",15,"☕","Drinks"],
  [7,"Idli (3 pcs)",35,"🍥","Meals"], [8,"Veg Meals",80,"🍛","Meals"],
  [9,"Coffee",20,"☕","Drinks"]
].map(([id, name, price, icon, category]) => ({id, name, price, icon, category}));
const PACKING = 5;
const $ = id => document.getElementById(id);
const form = $("checkout");

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const esc = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

let cart = load("cart", {});          // { productId: quantity }
let orders = load("orders", []);
let category = "All";

const cartLines = () => products.filter(p => cart[p.id]).map(p => ({...p, qty: cart[p.id]}));
const totals = items => {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const packing = items.length && form.elements.type.value === "Takeaway" ? PACKING : 0;
  return {subtotal, packing, total: subtotal + packing};
};
const stepper = id => `<span class="step">
  <button type="button" data-id="${id}" data-change="-1" aria-label="Remove one">−</button>
  <b>${cart[id]}</b>
  <button type="button" data-id="${id}" data-change="1" aria-label="Add one">+</button></span>`;

function renderMenu() {
  $("filters").innerHTML = ["All", "Meals", "Snacks", "Drinks"].map(c =>
    `<button data-cat="${c}" class="${c === category ? "active" : ""}">${c}</button>`).join("");
  const query = $("search").value.trim().toLowerCase();
  const list = products.filter(p =>
    (category === "All" || p.category === category) && p.name.toLowerCase().includes(query));
  $("menu").innerHTML = list.map(p => `<article>
    <span class="icon">${p.icon}</span>
    <div><h3>${p.name}</h3><p>₹${p.price}</p></div>
    ${cart[p.id] ? stepper(p.id) : `<button class="primary" data-id="${p.id}" data-change="1">Add</button>`}
  </article>`).join("") || "<p>No food matches your search.</p>";
}

function renderCart() {
  const items = cartLines();
  const t = totals(items);
  $("cart").innerHTML = items.map(i =>
    `<div class="row"><span>${i.name}</span>${stepper(i.id)}<b>₹${i.price * i.qty}</b></div>`
  ).join("") || "<p>Your cart is empty. Add something from the menu.</p>";
  $("count").textContent = `(${items.reduce((s, i) => s + i.qty, 0)} items)`;
  $("bill").innerHTML = `<div class="row"><span>Subtotal</span><span>₹${t.subtotal}</span></div>
    <div class="row"><span>Packing charge</span><span>₹${t.packing}</span></div>
    <div class="row total"><span>Total</span><span>₹${t.total}</span></div>`;
  $("orderBtn").disabled = !items.length;
}

function refresh() { save("cart", cart); renderMenu(); renderCart(); }

function newOrderId() {
  const d = new Date();
  const day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const n = orders.filter(o => o.id.includes(day)).length + 1;
  return `CC-${day}-${String(n).padStart(3, "0")}`;
}

// Demo status: moves forward with time. A real canteen would update this from a server.
function status(o) {
  if (o.cancelled) return "Cancelled";
  const minutes = (Date.now() - o.time) / 60000;
  return minutes < 1 ? "Received" : minutes < 5 ? "Preparing" : "Ready for pickup";
}

function receiptHTML(o) {
  return `<h2>Order ${o.id}</h2>
    <p>${new Date(o.time).toLocaleString("en-IN")}</p>
    <p>${esc(o.name)} (${esc(o.roll)}), ${esc(o.phone)}<br>${o.type}, ${o.pickup}<br>Payment: ${o.payment}</p>
    ${o.items.map(i => `<div class="row"><span>${i.name} × ${i.qty}</span><span>₹${i.price * i.qty}</span></div>`).join("")}
    <div class="row"><span>Packing charge</span><span>₹${o.packing}</span></div>
    <div class="row total"><span>Total</span><span>₹${o.total}</span></div>
    ${o.note ? `<p>Note: ${esc(o.note)}</p>` : ""}`;
}

function renderOrders() {
  $("orders").innerHTML = orders.slice().reverse().map(o => `<div class="panel">
    <div class="row"><b>${o.id}</b><span class="badge">${status(o)}</span></div>
    <p>${o.items.map(i => `${i.name} × ${i.qty}`).join(", ")}</p>
    <p>₹${o.total}, ${o.payment}</p>
    <div class="actions">
      <button data-action="view" data-order="${o.id}">View receipt</button>
      <button data-action="again" data-order="${o.id}">Order again</button>
      ${status(o) === "Received" ? `<button data-action="cancel" data-order="${o.id}">Cancel order</button>` : ""}
    </div></div>`).join("") || "<p>No orders yet. Your placed orders will show here.</p>";
}

function showReceipt(o) { $("receiptBody").innerHTML = receiptHTML(o); $("receipt").showModal(); }

function show(view) {
  ["menuView", "ordersView"].forEach(v => $(v).hidden = v !== view);
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  if (view === "ordersView") renderOrders();
}

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const {id, change, cat, view, action, order} = b.dataset;
  if (change) {
    const qty = Math.min(20, (cart[id] || 0) + Number(change));
    if (qty > 0) cart[id] = qty; else delete cart[id];
    refresh();
  }
  if (cat) { category = cat; renderMenu(); }
  if (view) show(view);
  if (action) {
    const o = orders.find(x => x.id === order);
    if (action === "view") showReceipt(o);
    if (action === "again") { cart = Object.fromEntries(o.items.map(i => [i.id, i.qty])); refresh(); show("menuView"); }
    if (action === "cancel" && confirm("Cancel this order?")) { o.cancelled = true; save("orders", orders); renderOrders(); }
  }
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const items = cartLines();
  if (!items.length) return;
  const data = Object.fromEntries(new FormData(form));
  if (!data.name.trim() || !data.roll.trim()) return alert("Enter your name and ID.");
  const order = {...data, ...totals(items), items, id: newOrderId(), time: Date.now()};
  orders.push(order);
  save("orders", orders);
  save("customer", {name: data.name, roll: data.roll, phone: data.phone});
  cart = {};
  form.elements.note.value = "";
  refresh();
  showReceipt(order);
});

form.elements.type.addEventListener("change", renderCart);
$("search").addEventListener("input", renderMenu);
$("closeBtn").onclick = () => $("receipt").close();
$("printBtn").onclick = () => window.print();
setInterval(() => { if (!$("ordersView").hidden) renderOrders(); }, 15000);

Object.entries(load("customer", {})).forEach(([k, v]) => form.elements[k].value = v);
refresh();

let installPrompt;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; $("installBtn").hidden = false; });
$("installBtn").onclick = async () => { await installPrompt.prompt(); $("installBtn").hidden = true; };
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(console.error);
