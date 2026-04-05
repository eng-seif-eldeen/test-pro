// ============================================================
// LUXE — Shared Main Script
// ============================================================

/* ---- Navbar scroll effect ---- */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar?.classList.toggle('scrolled', window.scrollY > 40);
  // Back to top
  document.getElementById('backToTop')?.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

/* ---- Hamburger mobile menu ---- */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger?.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});
navLinks?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger?.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

/* ---- Back to Top ---- */
document.getElementById('backToTop')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---- Page Transition on internal links ---- */
document.addEventListener('DOMContentLoaded', () => {
  // Fade in on load
  const pt = document.getElementById('pageTransition');
  if (pt) {
    pt.style.opacity = '1';
    pt.style.pointerEvents = 'none';
    requestAnimationFrame(() => {
      pt.style.transition = 'opacity 0.3s ease';
      pt.style.opacity = '0';
    });
  }

  // Intercept internal navigation
  document.body.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || link.target === '_blank') return;
    // Only intercept same-origin .html links
    if (href.endsWith('.html') || href.match(/\.html\?/)) {
      e.preventDefault();
      const pt = document.getElementById('pageTransition');
      if (pt) {
        pt.style.transition = 'opacity 0.25s ease';
        pt.style.opacity = '1';
        pt.style.pointerEvents = 'all';
        setTimeout(() => { window.location.href = href; }, 260);
      } else {
        window.location.href = href;
      }
    }
  });
});

/* ---- Toast Notification ---- */
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ---- Generate Star Rating HTML ---- */
function starsHTML(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let html = '';
  for (let i = 0; i < 5; i++) {
    if (i < full) html += '★';
    else if (i === full && half) html += '½';
    else html += '☆';
  }
  return html;
}

/* ---- Format Price ---- */
function formatPrice(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });
}

/* ---- Build a Product Card element ---- */
function buildProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  const wishlist = JSON.parse(localStorage.getItem('luxe_wishlist') || '[]');
  const isWished = wishlist.includes(product.id);
  card.innerHTML = `
    <div class="product-card-img" style="background:${product.gradient}">
      ${product.iconPath}
      ${product.badge ? `<div class="product-card-badge${product.badge === 'Sale' ? ' sale' : ''}">${product.badge}</div>` : ''}
      <div class="product-card-actions">
        <button class="card-action-btn${isWished ? ' card-wish-active' : ''}" title="Wishlist"
          onclick="event.stopPropagation(); toggleWishlist(${product.id}, this)">
          <svg width="16" height="16" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        </button>
        <button class="card-action-btn" title="Quick view"
          onclick="event.stopPropagation(); window.location='product.html?id=${product.id}'">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
      </div>
    </div>
    <div class="product-card-body">
      <div class="product-card-cat">${product.category}</div>
      <div class="product-card-name">${product.name}</div>
      <div class="product-card-rating">
        <span class="stars">${starsHTML(product.rating)}</span>
        <span class="rating-count">(${product.reviews})</span>
      </div>
      <div class="product-card-footer">
        <div class="product-price">
          ${product.oldPrice ? `<span class="old-price">${formatPrice(product.oldPrice)}</span>` : ''}
          ${formatPrice(product.price)}
        </div>
        <button class="card-add-btn" title="Add to cart"
          onclick="event.stopPropagation(); addToCartFromCard(${product.id})">+</button>
      </div>
    </div>
  `;
  card.addEventListener('click', () => { window.location.href = `product.html?id=${product.id}`; });
  return card;
}

/* ---- Add to Cart from Card ---- */
function addToCartFromCard(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  Cart.add(productId, 1);
  showToast(`"${product.name}" added to cart ✓`);
  if (typeof renderDrawer === 'function') renderDrawer();
}

/* ---- Wishlist Toggle ---- */
function getWishlist() {
  return JSON.parse(localStorage.getItem('luxe_wishlist') || '[]');
}
function saveWishlist(list) {
  localStorage.setItem('luxe_wishlist', JSON.stringify(list));
}
function toggleWishlist(productId, btn) {
  const list = getWishlist();
  const idx = list.indexOf(productId);
  if (idx === -1) {
    list.push(productId);
    btn.classList.add('card-wish-active');
    btn.querySelector('svg')?.setAttribute('fill', 'currentColor');
    showToast('Added to wishlist ♥');
  } else {
    list.splice(idx, 1);
    btn.classList.remove('card-wish-active');
    btn.querySelector('svg')?.setAttribute('fill', 'none');
    showToast('Removed from wishlist');
  }
  saveWishlist(list);
}

/* ---- Contact form handler ---- */
function handleContact(e) {
  e.preventDefault();
  showToast('Message sent! We\'ll reply within 24h ✓');
  e.target.reset();
}

/* ---- Newsletter handler ---- */
function handleNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector('input');
  showToast(`Subscribed! Welcome to LUXE ✓`);
  if (input) input.value = '';
}

/* ---- Inject nav-icon-btn styles if not already in CSS ---- */
(function injectNavIconStyle() {
  if (document.getElementById('nav-icon-style')) return;
  const s = document.createElement('style');
  s.id = 'nav-icon-style';
  s.textContent = `
    .nav-icon-btn {
      width:38px; height:38px; border-radius:var(--radius-sm);
      border:1px solid var(--border); display:flex; align-items:center;
      justify-content:center; color:var(--text-muted); cursor:pointer;
      transition:var(--transition); background:transparent;
    }
    .nav-icon-btn:hover { border-color:var(--accent); color:var(--accent); background:var(--accent-glow); }
  `;
  document.head.appendChild(s);
})();
