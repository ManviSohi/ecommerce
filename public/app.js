// ---- API helper ----
async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ---- Cart (stored in localStorage) ----
const Cart = {
  get() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  },
  save(items) {
    localStorage.setItem('cart', JSON.stringify(items));
    updateCartBadge();
  },
  add(productId, quantity = 1) {
    const items = Cart.get();
    const existing = items.find(i => i.productId === productId);
    if (existing) existing.quantity += quantity;
    else items.push({ productId, quantity });
    Cart.save(items);
  },
  updateQuantity(productId, quantity) {
    let items = Cart.get();
    if (quantity <= 0) {
      items = items.filter(i => i.productId !== productId);
    } else {
      const existing = items.find(i => i.productId === productId);
      if (existing) existing.quantity = quantity;
    }
    Cart.save(items);
  },
  remove(productId) {
    Cart.save(Cart.get().filter(i => i.productId !== productId));
  },
  clear() {
    Cart.save([]);
  },
  count() {
    return Cart.get().reduce((sum, i) => sum + i.quantity, 0);
  }
};

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const count = Cart.count();
  badge.textContent = count;
  badge.style.display = count > 0 ? 'inline-block' : 'none';
}

// ---- Header / auth state ----
async function renderHeader() {
  const navLinks = document.getElementById('nav-links');
  if (!navLinks) return;

  let user = null;
  try {
    user = await api('/auth/me');
  } catch (e) {
    user = null;
  }

  navLinks.innerHTML = `
    <a href="/index.html">Products</a>
    <a href="/orders.html">Orders</a>
    <a href="/cart.html" class="cart-link">Cart <span id="cart-badge" class="cart-badge">0</span></a>
    ${user
      ? `<span>Hi, ${escapeHtml(user.name)}</span><button id="logout-btn">Logout</button>`
      : `<a href="/login.html">Login</a><a href="/register.html">Register</a>`}
  `;

  updateCartBadge();

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await api('/auth/logout', { method: 'POST' });
      window.location.href = '/index.html';
    });
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatPrice(num) {
  return `$${Number(num).toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', renderHeader);
