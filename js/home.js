// ============================================================
// LUXE — Home Page Script
// ============================================================

const REVIEWS_DATA = [
  { name: "Sophia M.",    avatar: "#e8c96d", initial: "S", rating: 5, text: "Absolutely obsessed with my new leather bag. The quality is beyond what I expected — the stitching is immaculate and the leather is buttery soft. Worth every penny.", product: "Artisan Leather Bag", date: "2 days ago" },
  { name: "James T.",     avatar: "#667eea", initial: "J", rating: 5, text: "The Aether Pro headphones have completely changed my work-from-home setup. Noise cancellation is exceptional and 30 hours of battery is no joke.", product: "Aether Pro Headphones", date: "1 week ago" },
  { name: "Aisha K.",     avatar: "#f093fb", initial: "A", rating: 4, text: "Really love the cashmere turtleneck. It's incredibly soft and the color is exactly as shown. Sizing runs slightly large — I'd recommend going one down.", product: "Cashmere Turtleneck", date: "1 week ago" },
  { name: "Carlos R.",    avatar: "#55efc4", initial: "C", rating: 5, text: "The Ritual Face Serum is genuinely life-changing. My skin has never looked better. I've tried dozens of serums at this price point — this is the one.", product: "Ritual Face Serum", date: "2 weeks ago" },
  { name: "Nina L.",      avatar: "#fd79a8", initial: "N", rating: 5, text: "Fast shipping, beautiful packaging, and the Nordic lamp looks incredible in my living room. The warm light is perfect for evenings. Highly recommend.", product: "Nordic Table Lamp", date: "3 weeks ago" },
  { name: "David P.",     avatar: "#a29bfe", initial: "D", rating: 4, text: "The Art of Less arrived in perfect condition. It's exactly the kind of thoughtful, well-written book I was looking for. Already gifted two copies.", product: "The Art of Less", date: "1 month ago" },
];

document.addEventListener('DOMContentLoaded', () => {
  renderFeaturedProducts();
  renderReviews();
  animateOnScroll();
  trackRecentlyViewed();
});

/* ---- Render Featured Products ---- */
function renderFeaturedProducts() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  const featured = FEATURED_IDS.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
  featured.forEach((product, i) => {
    const card = buildProductCard(product);
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms`;
    grid.appendChild(card);
  });
  // Trigger when in view
  observeGrid(grid);
}

/* ---- Render Reviews ---- */
function renderReviews() {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;
  REVIEWS_DATA.forEach((r, i) => {
    const card = document.createElement('div');
    card.className = 'review-card';
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms`;
    card.innerHTML = `
      <div class="review-header">
        <div class="review-avatar" style="background:${r.avatar}">${r.initial}</div>
        <div class="review-meta">
          <strong>${r.name}</strong>
          <span>${r.date}</span>
        </div>
      </div>
      <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
      <p class="review-text">${r.text}</p>
      <div class="review-product">Verified purchase · ${r.product}</div>
    `;
    grid.appendChild(card);
  });
  observeGrid(grid);
}

/* ---- Track recently viewed (stored in sessionStorage) ---- */
function trackRecentlyViewed() {
  // On homepage just read — products track themselves
}

/* ---- Intersection Observer helper ---- */
function observeGrid(container) {
  if (!('IntersectionObserver' in window)) {
    container.querySelectorAll('*').forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    return;
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.product-card, .review-card').forEach(child => {
          child.style.opacity = '1';
          child.style.transform = 'translateY(0)';
        });
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });
  obs.observe(container);
}

/* ---- Intersection Observer for scroll-reveal ---- */
function animateOnScroll() {
  const elements = document.querySelectorAll(
    '.cat-card, .section-header, .about-text, .about-visual, .contact-item, .badge, .promo-text'
  );
  if (!('IntersectionObserver' in window)) { elements.forEach(el => el.style.opacity = '1'); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  elements.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.55s ease ${i * 50}ms, transform 0.55s ease ${i * 50}ms`;
    observer.observe(el);
  });
}

/* ---- Inject card fade-in keyframe ---- */
const style = document.createElement('style');
style.textContent = `
  @keyframes cardFadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);
