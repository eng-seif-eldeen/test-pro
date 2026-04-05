// ============================================================
// LUXE — Search Overlay
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('searchOverlay');
  const input   = document.getElementById('searchOverlayInput');
  const toggleBtn = document.getElementById('searchToggle');
  const closeBtn  = document.getElementById('searchOverlayClose');

  if (!overlay) return;

  // Open
  toggleBtn?.addEventListener('click', () => {
    overlay.classList.add('open');
    setTimeout(() => input?.focus(), 100);
  });

  // Close
  function closeSearch() {
    overlay.classList.remove('open');
    if (input) input.value = '';
    renderSearchResults('');
  }

  closeBtn?.addEventListener('click', closeSearch);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSearch();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeSearch();
  });

  // Live search
  input?.addEventListener('input', (e) => {
    renderSearchResults(e.target.value.trim().toLowerCase());
  });
});

/* ---- Render search results ---- */
function renderSearchResults(query) {
  const grid = document.getElementById('searchResultsGrid');
  const hint = document.getElementById('searchHint');
  if (!grid) return;

  if (!query) {
    grid.innerHTML = '';
    if (hint) hint.style.display = 'block';
    return;
  }

  if (hint) hint.style.display = 'none';

  const results = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query) ||
    p.description.toLowerCase().includes(query)
  ).slice(0, 6);

  if (results.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;padding:24px 0">No products found for "<em style='color:var(--accent)'>${query}</em>"</p>`;
    return;
  }

  grid.innerHTML = results.map(p => `
    <a href="product.html?id=${p.id}" class="search-result-card" onclick="closeSearchNav()">
      <div class="src-img" style="background:${p.gradient}">
        ${p.iconPath.replace('width="80"','width="36"').replace('height="80"','height="36"')}
      </div>
      <div class="src-info">
        <div class="src-cat">${p.category}</div>
        <div class="src-name">${p.name}</div>
        <div class="src-price">${formatPrice(p.price)}</div>
      </div>
    </a>
  `).join('');
}

function closeSearchNav() {
  document.getElementById('searchOverlay')?.classList.remove('open');
}

/* Inject search result card styles */
const searchStyle = document.createElement('style');
searchStyle.textContent = `
  .search-result-card {
    display:flex; align-items:center; gap:12px;
    padding:12px; border-radius:var(--radius-sm);
    border:1px solid var(--border); background:var(--card);
    transition:border-color 0.2s, transform 0.2s;
    animation: srcIn 0.2s ease;
  }
  @keyframes srcIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .search-result-card:hover { border-color:var(--accent); transform:translateY(-2px); }
  .src-img {
    width:52px; height:52px; border-radius:8px; flex-shrink:0;
    display:flex; align-items:center; justify-content:center; overflow:hidden;
  }
  .src-cat { font-size:0.68rem; text-transform:uppercase; letter-spacing:.08em; color:var(--accent); margin-bottom:2px; }
  .src-name { font-size:0.85rem; font-weight:600; color:var(--text); margin-bottom:3px; }
  .src-price { font-size:0.8rem; font-weight:700; color:var(--text-muted); }
`;
document.head.appendChild(searchStyle);
