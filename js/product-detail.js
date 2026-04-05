// ============================================================
// LUXE — Product Detail Page Script
// ============================================================

let selectedQty = 1;
let selectedColor = 0;
let selectedSize = null;
let currentGradient = '';

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  const product = PRODUCTS.find(p => p.id === id);

  if (!product) {
    document.getElementById('detailContent').innerHTML =
      '<p style="color:var(--text-muted);text-align:center;padding:60px">Product not found. <a href="products.html" style="color:var(--accent)">Browse all products →</a></p>';
    return;
  }

  renderDetail(product);
  renderRelated(product);
  renderRecentlyViewed(product.id);
  trackRecentlyViewed(product.id);
  setupZoomLightbox();

  document.getElementById('breadProduct').textContent = product.name;
  document.title = `${product.name} — LUXE`;
});

/* ---- Track recently viewed ---- */
function trackRecentlyViewed(id) {
  try {
    let rv = JSON.parse(sessionStorage.getItem('luxe_rv') || '[]');
    rv = [id, ...rv.filter(x => x !== id)].slice(0, 8);
    sessionStorage.setItem('luxe_rv', JSON.stringify(rv));
  } catch(e) {}
}

/* ---- Render product detail ---- */
function renderDetail(product) {
  currentGradient = product.gradient;
  const savePercent = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : null;

  const thumbGradients = [
    product.gradient,
    'linear-gradient(135deg,#1a1818,#3a3030)',
    'linear-gradient(135deg,#0a1828,#1a3a5a)',
    'linear-gradient(135deg,#1a0a2a,#3a1a5a)',
  ];

  const thumbsHTML = thumbGradients.map((g, i) => `
    <div class="detail-thumb ${i === 0 ? 'active' : ''}"
         style="background:${g}"
         onclick="switchThumb(this, '${g.replace(/'/g,"\\'")}')"
         data-gradient="${g.replace(/"/g,'&quot;')}">
      ${product.iconPath.replace('width="80"','width="28"').replace('height="80"','height="28"')}
    </div>
  `).join('');

  const colorsHTML = product.colors.length ? `
    <div class="detail-selector-label">Color</div>
    <div class="color-options">
      ${product.colors.map((c,i) => `
        <div class="color-dot ${i===0?'active':''}" style="background:${c}"
             onclick="selectColor(this,${i})" title="${c}"></div>
      `).join('')}
    </div>` : '';

  const sizesHTML = product.sizes.length ? `
    <div class="detail-selector-label">Size</div>
    <div class="size-options">
      ${product.sizes.map((s,i) => `
        <button class="size-btn ${i===0?'active':''}"
                onclick="selectSize(this,'${s}')">${s}</button>
      `).join('')}
    </div>` : '';

  if (product.sizes.length) selectedSize = product.sizes[0];

  const featuresHTML = product.features.map(f =>
    `<div class="feature-item"><span>${featureIcon(f)}</span> ${f}</div>`
  ).join('');

  document.getElementById('detailContent').innerHTML = `
    <!-- Image Side -->
    <div class="detail-img-wrap">
      <div class="detail-img-main" id="mainImg" style="background:${product.gradient}" title="Click to zoom">
        <div class="zoom-hint">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          Zoom
        </div>
        <div id="mainImgIcon">
          ${product.iconPath.replace('width="80"','width="160"').replace('height="80"','height="160"')}
        </div>
        ${product.badge ? `<div class="product-card-badge${product.badge==='Sale'?' sale':''}" style="font-size:.8rem;padding:5px 14px">${product.badge}</div>` : ''}
      </div>
      <div class="detail-thumbs">${thumbsHTML}</div>
    </div>

    <!-- Info Side -->
    <div class="detail-info">
      <div class="detail-cat">
        ${product.category}
        ${product.badge ? `<span class="detail-badge">${product.badge}</span>` : ''}
      </div>
      <h1 class="detail-title">${product.name}</h1>

      <div class="detail-rating">
        <span class="detail-stars">${starsHTML(product.rating)}</span>
        <span class="detail-rating-count">${product.rating} · ${product.reviews} reviews</span>
        <span style="font-size:.78rem;color:var(--green);margin-left:8px">
          ${product.stock > 20 ? '✓ In Stock' : product.stock > 0 ? `⚡ Only ${product.stock} left` : '✗ Out of Stock'}
        </span>
      </div>

      <div class="detail-price-row">
        <div class="detail-price">${formatPrice(product.price)}</div>
        ${product.oldPrice ? `<div class="detail-old-price">${formatPrice(product.oldPrice)}</div>` : ''}
        ${savePercent ? `<div class="detail-save">Save ${savePercent}%</div>` : ''}
      </div>

      <p class="detail-desc">${product.description}</p>

      ${colorsHTML}
      ${sizesHTML}

      <div class="detail-actions">
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty(-1)">−</button>
          <span class="qty-val" id="qtyVal">1</span>
          <button class="qty-btn" onclick="changeQty(1)">+</button>
        </div>
        <button class="btn-add-cart" id="addCartBtn" onclick="addDetailToCart(${product.id})">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
          Add to Cart
        </button>
        <button class="btn-wishlist" id="wishBtn" onclick="toggleDetailWishlist(${product.id})">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        </button>
      </div>

      <div class="detail-share">
        <span>Share:</span>
        <button onclick="shareProduct('${product.name}')" class="share-btn" title="Copy link">
          <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
          Copy link
        </button>
      </div>

      <div class="detail-features">${featuresHTML}</div>
    </div>
  `;

  // Check wishlist
  const wl = JSON.parse(localStorage.getItem('luxe_wishlist') || '[]');
  if (wl.includes(product.id)) {
    const wb = document.getElementById('wishBtn');
    if (wb) { wb.classList.add('active'); wb.querySelector('svg').setAttribute('fill','currentColor'); }
  }

  // Bind zoom click
  document.getElementById('mainImg')?.addEventListener('click', () => openZoom(product.gradient, product.iconPath));
}

/* ---- Zoom Lightbox ---- */
function setupZoomLightbox() {
  const overlay = document.getElementById('zoomOverlay');
  const closeBtn = document.getElementById('zoomClose');
  if (!overlay) return;
  overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target === closeBtn) closeZoom(); });
  closeBtn?.addEventListener('click', closeZoom);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeZoom(); });
}

function openZoom(gradient, iconPath) {
  const overlay = document.getElementById('zoomOverlay');
  const wrap = document.getElementById('zoomImgWrap');
  if (!overlay || !wrap) return;
  wrap.style.background = gradient;
  wrap.innerHTML = iconPath.replace('width="80"','width="220"').replace('height="80"','height="220"');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeZoom() {
  document.getElementById('zoomOverlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

/* ---- Render related products ---- */
function renderRelated(product) {
  const grid = document.getElementById('relatedGrid');
  if (!grid) return;
  const related = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  related.forEach(p => grid.appendChild(buildProductCard(p)));
}

/* ---- Quantity control ---- */
function changeQty(delta) {
  selectedQty = Math.max(1, Math.min(99, selectedQty + delta));
  document.getElementById('qtyVal').textContent = selectedQty;
}

/* ---- Color / Size selectors ---- */
function selectColor(el, idx) {
  document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
  el.classList.add('active');
  selectedColor = idx;
}
function selectSize(el, size) {
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  selectedSize = size;
}

/* ---- Switch main image thumb ---- */
function switchThumb(el, gradient) {
  currentGradient = gradient;
  document.querySelectorAll('.detail-thumb').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  const mainImg = document.getElementById('mainImg');
  if (mainImg) {
    mainImg.style.transition = 'opacity 0.2s';
    mainImg.style.opacity = '0';
    setTimeout(() => {
      mainImg.style.background = gradient;
      mainImg.style.opacity = '1';
    }, 180);
  }
  // Re-bind zoom with new gradient
  mainImg?.removeEventListener('click', mainImg._zoomHandler);
  mainImg._zoomHandler = () => openZoom(gradient, document.getElementById('mainImgIcon')?.innerHTML || '');
  mainImg?.addEventListener('click', mainImg._zoomHandler);
}

/* ---- Add to Cart ---- */
function addDetailToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  Cart.add(productId, selectedQty);
  showToast(`${selectedQty}× "${product.name}" added to cart ✓`);
  if (typeof renderDrawer === 'function') renderDrawer();

  const btn = document.getElementById('addCartBtn');
  if (btn) {
    btn.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> Added!`;
    btn.style.background = 'var(--green)';
    setTimeout(() => {
      btn.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg> Add to Cart`;
      btn.style.background = '';
    }, 1600);
  }
}

/* ---- Wishlist toggle ---- */
function toggleDetailWishlist(productId) {
  const btn = document.getElementById('wishBtn');
  const list = JSON.parse(localStorage.getItem('luxe_wishlist') || '[]');
  const idx = list.indexOf(productId);
  const svg = btn?.querySelector('svg');
  if (idx === -1) {
    list.push(productId);
    btn?.classList.add('active');
    svg?.setAttribute('fill','currentColor');
    showToast('Added to wishlist ♥');
  } else {
    list.splice(idx, 1);
    btn?.classList.remove('active');
    svg?.setAttribute('fill','none');
    showToast('Removed from wishlist');
  }
  localStorage.setItem('luxe_wishlist', JSON.stringify(list));
}

/* ---- Share product ---- */
function shareProduct(name) {
  const url = window.location.href;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => showToast(`Link copied for "${name}" ✓`));
  } else {
    showToast('Copy this URL to share');
  }
}

/* ---- Feature icon helper ---- */
function featureIcon(f) {
  return { 'Free Shipping':'🚚','2-Year Warranty':'🛡️','1-Year Warranty':'🛡️','Lifetime Warranty':'🛡️','Easy Returns':'↩️','Cruelty-Free':'🌿','Sustainable':'♻️','Vegan':'🌱','Handcrafted':'🤲','30-Day Trial':'⭐','Fragile Packaging':'📦' }[f] || '✓';
}

/* ---- Render recently viewed ---- */
function renderRecentlyViewed(currentId) {
  try {
    const rv = JSON.parse(sessionStorage.getItem('luxe_rv') || '[]')
      .filter(id => id !== currentId).slice(0, 4);
    if (rv.length === 0) return;
    const section = document.getElementById('recentlyViewedSection');
    const grid = document.getElementById('recentlyViewedGrid');
    if (!section || !grid) return;
    section.style.display = 'block';
    rv.forEach(id => {
      const p = PRODUCTS.find(x => x.id === id);
      if (p) grid.appendChild(buildProductCard(p));
    });
  } catch(e) {}
}


