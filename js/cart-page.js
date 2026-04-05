// ============================================================
// LUXE — Cart Page Script
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
});

/* ---- Render the full cart ---- */
function renderCart() {
  const items = Cart.getItems();
  const cartEmpty = document.getElementById('cartEmpty');
  const cartLayout = document.getElementById('cartLayout');

  if (items.length === 0) {
    cartEmpty.classList.remove('hidden');
    cartLayout.classList.add('hidden');
    return;
  }

  cartEmpty.classList.add('hidden');
  cartLayout.classList.remove('hidden');

  renderCartItems(items);
  updateSummary(items);
}

/* ---- Render individual cart items ---- */
function renderCartItems(items) {
  const list = document.getElementById('cartItemsList');
  list.innerHTML = '';

  items.forEach(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    if (!product) return;

    const total = product.price * item.qty;
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.dataset.id = product.id;
    el.innerHTML = `
      <!-- Product Info -->
      <div class="cart-item-product">
        <div class="cart-item-img" style="background:${product.gradient}">
          ${product.iconPath.replace('width="80"','width="36"').replace('height="80"','height="36"')}
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${product.name}</div>
          <div class="cart-item-cat">${product.category}</div>
        </div>
      </div>

      <!-- Price -->
      <div class="cart-item-price">${formatPrice(product.price)}</div>

      <!-- Quantity -->
      <div>
        <div class="cart-qty">
          <button class="cart-qty-btn" onclick="updateItemQty(${product.id}, ${item.qty - 1})">−</button>
          <span class="cart-qty-val">${item.qty}</span>
          <button class="cart-qty-btn" onclick="updateItemQty(${product.id}, ${item.qty + 1})">+</button>
        </div>
      </div>

      <!-- Total -->
      <div class="cart-item-total">${formatPrice(total)}</div>

      <!-- Remove -->
      <button class="cart-remove" onclick="removeItem(${product.id})" title="Remove">
        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
          <path d="M10 11v6M14 11v6"/>
          <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
        </svg>
      </button>
    `;
    list.appendChild(el);
  });
}

/* ---- Update summary totals ---- */
function updateSummary(items) {
  const subtotal = items.reduce((sum, item) => {
    const product = PRODUCTS.find(p => p.id === item.id);
    return product ? sum + product.price * item.qty : sum;
  }, 0);

  const shipping = subtotal > 0 ? (subtotal >= 100 ? 0 : 9.99) : 0;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  document.getElementById('summarySubtotal').textContent = formatPrice(subtotal);
  document.getElementById('summaryShipping').textContent = shipping === 0 ? 'FREE' : formatPrice(shipping);
  document.getElementById('summaryTax').textContent = formatPrice(tax);
  document.getElementById('summaryTotal').textContent = formatPrice(total);
}

/* ---- Update item quantity ---- */
function updateItemQty(productId, newQty) {
  if (newQty <= 0) {
    removeItem(productId);
    return;
  }
  Cart.setQty(productId, newQty);
  renderCart();
}

/* ---- Remove item from cart ---- */
function removeItem(productId) {
  const product = PRODUCTS.find(p => p.id === productId);

  // Animate removal
  const item = document.querySelector(`.cart-item[data-id="${productId}"]`);
  if (item) {
    item.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    item.style.opacity = '0';
    item.style.transform = 'translateX(20px)';
    setTimeout(() => {
      Cart.remove(productId);
      renderCart();
      if (product) showToast(`"${product.name}" removed`);
    }, 250);
  } else {
    Cart.remove(productId);
    renderCart();
  }
}

/* ---- Apply coupon code (demo) ---- */
function applyCoupon() {
  const code = document.getElementById('couponInput').value.trim().toUpperCase();
  const valid = { 'LUXE10': 10, 'SAVE20': 20, 'VIP30': 30 };
  if (valid[code]) {
    showToast(`Coupon applied! ${valid[code]}% off ✓`);
  } else {
    showToast('Invalid coupon code', 'error');
  }
}

/* ---- Handle checkout ---- */
function handleCheckout() {
  const items = Cart.getItems();
  if (items.length === 0) return;

  // Show modal
  document.getElementById('checkoutModal').classList.remove('hidden');
  Cart.clear();
}

/* ---- Close modal and redirect ---- */
function closeModal() {
  document.getElementById('checkoutModal').classList.add('hidden');
  window.location.href = 'products.html';
}
