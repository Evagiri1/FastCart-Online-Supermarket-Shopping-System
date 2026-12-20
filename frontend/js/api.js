const CATEGORIES = ['Snacks', 'Beverages', 'Dairy', 'Chocolates', 'Biscuits', 'Groceries'];
const DELIVERY_FEE = 50;
const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="100%" height="100%" fill="#e8f5e9"/><text x="50%" y="60%" font-size="90" text-anchor="middle">🛒</text></svg>'
);

const getToken = () => localStorage.getItem('token');
const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');
const money = (n) => 'Rs. ' + Number(n).toFixed(0);
const imgOf = (p) => p.image || PLACEHOLDER;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: 'Bearer ' + getToken() } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2000);
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = 'login.html';
}

/* ---------- cart (saved in the browser) ---------- */
const getCart = () => JSON.parse(localStorage.getItem('cart') || '[]');
const saveCart = (c) => { localStorage.setItem('cart', JSON.stringify(c)); renderNav(); };

function addToCart(p, qty = 1) {
  const cart = getCart();
  const item = cart.find((i) => i.id === p._id);
  const newQty = (item ? item.quantity : 0) + qty;
  if (newQty > p.stock) { toast('Only ' + p.stock + ' in stock'); return; }
  if (item) { item.quantity = newQty; item.stock = p.stock; }
  else cart.push({ id: p._id, name: p.name, price: p.price, image: p.image, stock: p.stock, quantity: qty });
  saveCart(cart);
  toast(p.name + ' added to cart');
}

/* ---------- navbar ---------- */
function renderNav() {
  const u = getUser();
  const count = getCart().reduce((s, i) => s + i.quantity, 0);
  document.getElementById('nav').innerHTML = `
    <header class="nav">
      <a href="index.html" class="logo">🛒 FastCart</a>
      <nav>
        <a href="index.html">Shop</a>
        ${u && u.role === 'admin' ? '<a href="admin.html">Admin Panel</a>' : ''}
        ${u && u.role !== 'admin' ? '<a href="orders.html">My Orders</a>' : ''}
        <a href="cart.html">🛒 Cart (${count})</a>
        ${u ? `<span>Hi, ${esc(u.name)}</span><a href="#" onclick="logout()">Logout</a>` : '<a href="login.html">Login</a>'}
      </nav>
    </header>`;
}