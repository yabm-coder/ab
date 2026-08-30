/* Maison de Rose — cart logic (localStorage-based) */
const CART_KEY = "mdr_cart";

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id, qty) {
  qty = qty || 1;
  const cart = getCart();
  cart[id] = (cart[id] || 0) + qty;
  saveCart(cart);
  renderCartDrawer();
  showToast(PRODUCTS[id].name + " toegevoegd aan je winkelwagen");
  return cart[id];
}

function setQty(id, qty) {
  const cart = getCart();
  if (qty <= 0) {
    delete cart[id];
  } else {
    cart[id] = qty;
  }
  saveCart(cart);
  renderCartDrawer();
  if (document.getElementById("cart-page-root")) renderCartPage();
}

function removeFromCart(id) {
  const cart = getCart();
  delete cart[id];
  saveCart(cart);
  renderCartDrawer();
  if (document.getElementById("cart-page-root")) renderCartPage();
}

function getCartCount() {
  const cart = getCart();
  return Object.values(cart).reduce((sum, q) => sum + q, 0);
}

function getCartTotal() {
  const cart = getCart();
  let total = 0;
  Object.keys(cart).forEach((id) => {
    if (PRODUCTS[id]) total += PRODUCTS[id].price * cart[id];
  });
  return total;
}

function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll(".cart-badge").forEach((el) => {
    el.textContent = count;
    el.classList.toggle("show", count > 0);
  });
}

/* ---------- toast ---------- */
let toastTimer;
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- cart drawer ---------- */
function cartLineTemplate(id, qty) {
  const p = PRODUCTS[id];
  if (!p) return "";
  return `
    <div class="cart-line" data-id="${id}">
      <div class="cart-line-media"><img src="${p.image}" alt="${p.name}"></div>
      <div class="cart-line-info">
        <h4>${p.name}</h4>
        <div class="cart-line-size">${p.size}</div>
        <div class="cart-line-qty">
          <button class="qty-btn" data-action="dec" aria-label="Verminder aantal">&minus;</button>
          <span>${qty}</span>
          <button class="qty-btn" data-action="inc" aria-label="Verhoog aantal">&plus;</button>
        </div>
      </div>
      <div class="cart-line-price">
        <span class="price">${formatPrice(p.price * qty)}</span>
        <button class="cart-line-remove" data-action="remove">Verwijderen</button>
      </div>
    </div>`;
}

function renderCartDrawer() {
  const itemsEl = document.getElementById("cart-drawer-items");
  const footEl = document.getElementById("cart-drawer-foot");
  if (!itemsEl) return;
  const cart = getCart();
  const ids = Object.keys(cart).filter((id) => cart[id] > 0 && PRODUCTS[id]);

  if (ids.length === 0) {
    itemsEl.innerHTML = `<div class="cart-empty">Je winkelwagen is nog leeg.<br>Ontdek onze collectie.</div>`;
    footEl.style.display = "none";
    return;
  }

  itemsEl.innerHTML = ids.map((id) => cartLineTemplate(id, cart[id])).join("");
  footEl.style.display = "block";
  document.getElementById("cart-drawer-total").textContent = formatPrice(getCartTotal());

  itemsEl.querySelectorAll(".cart-line").forEach((line) => {
    const id = line.dataset.id;
    line.querySelector('[data-action="inc"]').addEventListener("click", () => setQty(id, (getCart()[id] || 0) + 1));
    line.querySelector('[data-action="dec"]').addEventListener("click", () => setQty(id, (getCart()[id] || 0) - 1));
    line.querySelector('[data-action="remove"]').addEventListener("click", () => removeFromCart(id));
  });
}

function openCartDrawer() {
  document.getElementById("cart-overlay").classList.add("open");
  document.getElementById("cart-drawer").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeCartDrawer() {
  document.getElementById("cart-overlay").classList.remove("open");
  document.getElementById("cart-drawer").classList.remove("open");
  document.body.style.overflow = "";
}

/* ---------- full cart page ---------- */
function cartPageLineTemplate(id, qty) {
  const p = PRODUCTS[id];
  return `
    <div class="cart-page-line" data-id="${id}">
      <div class="cart-page-media"><img src="${p.image}" alt="${p.name}"></div>
      <div class="cart-page-info">
        <h3>${p.name}</h3>
        <p>${p.size} &middot; ${formatPrice(p.price)}</p>
        <div class="cart-line-qty">
          <button class="qty-btn" data-action="dec" aria-label="Verminder aantal">&minus;</button>
          <span>${qty}</span>
          <button class="qty-btn" data-action="inc" aria-label="Verhoog aantal">&plus;</button>
        </div>
      </div>
      <button class="cart-line-remove" data-action="remove">Verwijderen</button>
      <div class="cart-page-total-line">${formatPrice(p.price * qty)}</div>
    </div>`;
}

function renderCartPage() {
  const root = document.getElementById("cart-page-root");
  if (!root) return;
  const cart = getCart();
  const ids = Object.keys(cart).filter((id) => cart[id] > 0 && PRODUCTS[id]);

  if (ids.length === 0) {
    root.innerHTML = `
      <div class="cart-page-empty">
        <h2 class="section-title">Je winkelwagen is leeg</h2>
        <p>Ontdek onze collectie natuurlijke rozenverzorging.</p>
        <a href="index.html#collectie" class="btn btn-primary">Naar de collectie</a>
      </div>`;
    return;
  }

  root.innerHTML = `
    <div class="cart-page">
      <div class="cart-page-list">
        ${ids.map((id) => cartPageLineTemplate(id, cart[id])).join("")}
      </div>
      <div class="cart-summary">
        <h3>Overzicht</h3>
        <div class="summary-row"><span>Subtotaal</span><span id="summary-subtotal"></span></div>
        <div class="summary-row"><span>Verzending</span><span>Berekend bij afrekenen</span></div>
        <div class="summary-row total"><span>Totaal</span><span id="summary-total"></span></div>
        <button class="btn btn-primary btn-block" id="checkout-btn">Afrekenen</button>
        <a href="index.html#collectie" class="btn btn-outline btn-block" style="margin-top:10px;">Verder winkelen</a>
      </div>
    </div>`;

  document.getElementById("summary-subtotal").textContent = formatPrice(getCartTotal());
  document.getElementById("summary-total").textContent = formatPrice(getCartTotal());

  root.querySelectorAll(".cart-page-line").forEach((line) => {
    const id = line.dataset.id;
    line.querySelector('[data-action="inc"]').addEventListener("click", () => setQty(id, (getCart()[id] || 0) + 1));
    line.querySelector('[data-action="dec"]').addEventListener("click", () => setQty(id, (getCart()[id] || 0) - 1));
    line.querySelector('[data-action="remove"]').addEventListener("click", () => removeFromCart(id));
  });

  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      showToast("Checkout wordt binnenkort geactiveerd.");
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  renderCartDrawer();
  renderCartPage();

  const cartOpenBtns = document.querySelectorAll("[data-cart-open]");
  cartOpenBtns.forEach((btn) => btn.addEventListener("click", (e) => { e.preventDefault(); openCartDrawer(); }));
  const closeBtn = document.getElementById("cart-close");
  if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);
  const overlay = document.getElementById("cart-overlay");
  if (overlay) overlay.addEventListener("click", closeCartDrawer);
});
