// ============================================================
// LUXE — Cart Drawer (slide-in panel)
// ============================================================

const FREE_SHIP_THRESHOLD = 100;

/* Open/close helpers */
function openDrawer() {
  document.getElementById('cartDrawer')?.classList.add('open');
  document.getElementById('drawerOverlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
  renderDrawer();
}
function closeDrawer() {
  document.getElementById('cartDrawer')?.classList.remove('open');
  document.getElementById('drawerOverlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

/* Bind events once DOM is ready */
document.addEventListener('DOMContentLoaded', () => {
  // Cart button in nav opens drawer (unless we're on cart.html)
  const isCartPage = window.location.pathname.includes('cart.html');
  const drawerBtn = document.getElementById('cartDrawerBtn');

  if (drawerBtn) {
    drawerBtn.addEventListener('click', (e) => {
      if (isCartPage) {
        // On cart page, just stay
        return;
      }
      e.preventDefault();
      openDrawer();
    });
  }

  document.getElementById('drawerClose')?.addEventListener('click', closeDrawer);
  document.getElementById('drawerOverlay')?.addEventListener('click', closeDrawer);

  // Keyboard ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });
});

/* ---- Render drawer contents ---- */
function renderDrawer() {
  const items = Cart.getItems();
  const body = document.getElementById('drawerBody');
  const footer = document.getElementById('drawerFooter');
  const countBadge = document.getElementById('drawerCount');
  if (!body || !footer) return;

  const totalCount = Cart.totalCount();
  if (countBadge) countBadge.textContent = totalCount;

  if (items.length === 0) {
    body.innerHTML = `
      <div class="drawer-empty">
        <svg width="64" height="64" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
        <h4>Your cart is empty</h4>
        <p>Add some products to get started</p>
        <a href="products.html" class="btn-primary" style="margin-top:8px" onclick="closeDrawer()">Browse Products</a>
      </div>`;
    footer.innerHTML = '';
    return;
  }

  // Render items
  body.innerHTML = items.map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    if (!product) return '';
    return `
      <div class="drawer-item" id="drawer-item-${product.id}">
        <div class="drawer-item-img" style="background:${product.gradient}">
          ${product.iconPath.replace('width="80"','width="32"').replace('height="80"','height="32"')}
        </div>
        <div class="drawer-item-info">
          <div class="drawer-item-name">${product.name}</div>
          <div class="drawer-item-price">${formatPrice(product.price)} each</div>
          <div class="drawer-item-qty">
            <button class="drawer-qty-btn" onclick="drawerSetQty(${product.id}, ${item.qty - 1})">−</button>
            <span class="drawer-qty-val">${item.qty}</span>
            <button class="drawer-qty-btn" onclick="drawerSetQty(${product.id}, ${item.qty + 1})">+</button>
          </div>
        </div>
        <button class="drawer-item-remove" onclick="drawerRemove(${product.id})" title="Remove">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
          </svg>
        </button>
      </div>
    `;
  }).join('');

  // Footer
  const subtotal = Cart.totalPrice();
  const remaining = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIP_THRESHOLD) * 100);

  footer.innerHTML = `
    <div class="drawer-subtotal">
      <span>Subtotal (${totalCount} item${totalCount !== 1 ? 's' : ''})</span>
      <strong>${formatPrice(subtotal)}</strong>
    </div>
    <div class="drawer-ship-bar"><div class="drawer-ship-fill" style="width:${pct}%"></div></div>
    <p class="drawer-ship-label">
      ${remaining > 0
        ? `Add <strong style="color:var(--green)">${formatPrice(remaining)}</strong> more for free shipping`
        : `<span style="color:var(--green)">✓ You qualify for free shipping!</span>`}
    </p>
    <div class="drawer-actions">
      <a href="cart.html" class="drawer-btn-cart" onclick="closeDrawer()">View Full Cart</a>
      <button class="drawer-btn-checkout" onclick="drawerCheckout()">
        Checkout · ${formatPrice(subtotal)}
        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
    </div>
  `;
}

/* ---- Drawer actions ---- */
function drawerSetQty(id, qty) {
  if (qty <= 0) {
    drawerRemove(id);
    return;
  }
  Cart.setQty(id, qty);
  renderDrawer();
}

function drawerRemove(id) {
  const el = document.getElementById(`drawer-item-${id}`);
  if (el) {
    el.style.transition = 'opacity 0.2s, transform 0.2s';
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    setTimeout(() => {
      Cart.remove(id);
      renderDrawer();
    }, 200);
  } else {
    Cart.remove(id);
    renderDrawer();
  }
}

function drawerCheckout() {
  closeDrawer();
  // Transition to cart page
  const pt = document.getElementById('pageTransition');
  if (pt) {
    pt.classList.add('active');
    setTimeout(() => { window.location.href = 'cart.html'; }, 250);
  } else {
    window.location.href = 'cart.html';
  }
}
