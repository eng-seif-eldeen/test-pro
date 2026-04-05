// ============================================================
// LUXE — Wishlist Page
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  renderWishlist();
});

function renderWishlist() {
  const grid = document.getElementById('wishlistGrid');
  const empty = document.getElementById('wishlistEmpty');
  const toolbar = document.getElementById('wishlistToolbar');
  const countEl = document.getElementById('wishCount');
  if (!grid) return;

  const list = getWishlistIds();
  const products = list.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);

  countEl.textContent = `${products.length} item${products.length !== 1 ? 's' : ''} saved`;

  if (products.length === 0) {
    grid.classList.add('hidden');
    toolbar.classList.add('hidden');
    empty.classList.remove('hidden');
    return;
  }

  grid.classList.remove('hidden');
  toolbar.classList.remove('hidden');
  empty.classList.add('hidden');
  grid.innerHTML = '';

  products.forEach((product, i) => {
    const card = buildProductCard(product);
    card.classList.add('wishlist-card');
    // Override wishlist button to show remove icon
    const actionBtns = card.querySelectorAll('.card-action-btn');
    if (actionBtns[0]) {
      actionBtns[0].innerHTML = `<svg width="16" height="16" fill="var(--red)" stroke="var(--red)" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`;
      actionBtns[0].setAttribute('onclick', `event.stopPropagation(); removeFromWishlist(${product.id})`);
      actionBtns[0].title = 'Remove from wishlist';
    }

    card.style.opacity = '0';
    card.style.transform = 'translateY(16px)';
    card.style.transition = `opacity 0.4s ease ${i * 60}ms, transform 0.4s ease ${i * 60}ms`;
    grid.appendChild(card);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }));
  });
}

function removeFromWishlist(productId) {
  const list = getWishlistIds().filter(id => id !== productId);
  localStorage.setItem('luxe_wishlist', JSON.stringify(list));
  const product = PRODUCTS.find(p => p.id === productId);
  showToast(`Removed "${product?.name}" from wishlist`);
  renderWishlist();
}

function addAllToCart() {
  const list = getWishlistIds();
  if (list.length === 0) return;
  list.forEach(id => Cart.add(id, 1));
  showToast(`${list.length} item${list.length !== 1 ? 's' : ''} added to cart ✓`);
  renderDrawer();
}

function getWishlistIds() {
  return JSON.parse(localStorage.getItem('luxe_wishlist') || '[]');
}

// Also expose globally so main.js toggleWishlist works
function getWishlist() { return getWishlistIds(); }
function saveWishlist(list) { localStorage.setItem('luxe_wishlist', JSON.stringify(list)); }
