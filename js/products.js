// ============================================================
// LUXE — Products Page Script
// ============================================================

/* State */
let state = {
  category: 'all',
  search: '',
  sort: 'default',
  maxPrice: 1000,
  minRating: 0,
  view: 'grid'
};

document.addEventListener('DOMContentLoaded', () => {
  // Read URL params for category pre-filter
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  if (cat && cat !== 'all') {
    state.category = cat;
    const radio = document.querySelector(`input[name="category"][value="${cat}"]`);
    if (radio) radio.checked = true;
  }

  bindEvents();
  renderProducts();
});

/* ---- Bind all filter/sort/search events ---- */
function bindEvents() {
  // Search
  const searchInput = document.getElementById('searchInput');
  searchInput?.addEventListener('input', (e) => {
    state.search = e.target.value.trim().toLowerCase();
    renderProducts();
  });

  // Sort
  const sortSelect = document.getElementById('sortSelect');
  sortSelect?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  // Category radios
  document.querySelectorAll('input[name="category"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      state.category = e.target.value;
      renderProducts();
    });
  });

  // Price range
  const priceRange = document.getElementById('priceRange');
  const priceVal = document.getElementById('priceVal');
  priceRange?.addEventListener('input', (e) => {
    state.maxPrice = parseInt(e.target.value);
    priceVal.textContent = `$${state.maxPrice}`;
    renderProducts();
  });

  // Rating
  document.querySelectorAll('input[name="rating"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      state.minRating = parseFloat(e.target.value);
      renderProducts();
    });
  });

  // Clear all filters
  document.getElementById('clearFilters')?.addEventListener('click', clearAllFilters);

  // View toggle
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const grid = document.getElementById('productsGrid');
      grid.classList.toggle('list-view', state.view === 'list');
    });
  });

  // Mobile filter toggle
  const filterToggle = document.getElementById('filterToggle');
  const sidebar = document.getElementById('filtersSidebar');
  filterToggle?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
  // Close sidebar on outside click (mobile)
  document.addEventListener('click', (e) => {
    if (sidebar && sidebar.classList.contains('open')) {
      if (!sidebar.contains(e.target) && e.target !== filterToggle) {
        sidebar.classList.remove('open');
      }
    }
  });
}

/* ---- Apply filters and return sorted product list ---- */
function getFilteredProducts() {
  let list = [...PRODUCTS];

  // Category filter
  if (state.category !== 'all') {
    list = list.filter(p => p.category === state.category);
  }

  // Search filter
  if (state.search) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(state.search) ||
      p.category.toLowerCase().includes(state.search) ||
      p.description.toLowerCase().includes(state.search)
    );
  }

  // Price filter
  list = list.filter(p => p.price <= state.maxPrice);

  // Rating filter
  if (state.minRating > 0) {
    list = list.filter(p => p.rating >= state.minRating);
  }

  // Sort
  switch (state.sort) {
    case 'price-asc':  list.sort((a, b) => a.price - b.price); break;
    case 'price-desc': list.sort((a, b) => b.price - a.price); break;
    case 'rating':     list.sort((a, b) => b.rating - a.rating); break;
    case 'name':       list.sort((a, b) => a.name.localeCompare(b.name)); break;
    default: break; // featured/default order
  }

  return list;
}

/* ---- Render products to the grid ---- */
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const noResults = document.getElementById('noResults');
  const resultsCount = document.getElementById('resultsCount');
  if (!grid) return;

  const products = getFilteredProducts();

  // Update count
  resultsCount.textContent = `Showing ${products.length} product${products.length !== 1 ? 's' : ''}`;

  // Clear grid
  grid.innerHTML = '';

  if (products.length === 0) {
    noResults.classList.remove('hidden');
    return;
  }
  noResults.classList.add('hidden');

  // Apply list view class
  grid.classList.toggle('list-view', state.view === 'list');

  // Render cards with stagger
  products.forEach((product, i) => {
    const card = buildProductCard(product);
    card.style.opacity = '0';
    card.style.transform = 'translateY(16px)';
    card.style.transition = `opacity 0.35s ease ${i * 40}ms, transform 0.35s ease ${i * 40}ms`;
    grid.appendChild(card);
    // Trigger animation on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      });
    });
  });
}

/* ---- Clear all filters ---- */
function clearAllFilters() {
  state.category = 'all';
  state.search = '';
  state.sort = 'default';
  state.maxPrice = 1000;
  state.minRating = 0;

  // Reset UI
  document.querySelector('input[name="category"][value="all"]').checked = true;
  document.querySelector('input[name="rating"][value="0"]').checked = true;
  document.getElementById('searchInput').value = '';
  document.getElementById('sortSelect').value = 'default';
  document.getElementById('priceRange').value = 1000;
  document.getElementById('priceVal').textContent = '$1000';

  renderProducts();
}
