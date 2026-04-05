// ============================================================
// LUXE — Cart Utility (localStorage-backed)
// ============================================================

const Cart = {
  /**
   * Get all cart items from localStorage
   * @returns {Array} cart items [{id, qty, ...}]
   */
  getItems() {
    try {
      return JSON.parse(localStorage.getItem('luxe_cart')) || [];
    } catch {
      return [];
    }
  },

  /**
   * Save cart to localStorage
   * @param {Array} items
   */
  saveItems(items) {
    localStorage.setItem('luxe_cart', JSON.stringify(items));
    Cart.updateCountBadge();
  },

  /**
   * Add product to cart or increase quantity
   * @param {number} productId
   * @param {number} qty
   */
  add(productId, qty = 1) {
    const items = Cart.getItems();
    const existing = items.find(i => i.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ id: productId, qty });
    }
    Cart.saveItems(items);
  },

  /**
   * Remove item by product id
   * @param {number} productId
   */
  remove(productId) {
    const items = Cart.getItems().filter(i => i.id !== productId);
    Cart.saveItems(items);
  },

  /**
   * Set exact quantity for an item
   * @param {number} productId
   * @param {number} qty — if <= 0, removes item
   */
  setQty(productId, qty) {
    if (qty <= 0) {
      Cart.remove(productId);
      return;
    }
    const items = Cart.getItems();
    const item = items.find(i => i.id === productId);
    if (item) item.qty = qty;
    Cart.saveItems(items);
  },

  /**
   * Clear entire cart
   */
  clear() {
    Cart.saveItems([]);
  },

  /**
   * Get total item count (sum of quantities)
   * @returns {number}
   */
  totalCount() {
    return Cart.getItems().reduce((sum, i) => sum + i.qty, 0);
  },

  /**
   * Get total price
   * @returns {number}
   */
  totalPrice() {
    const items = Cart.getItems();
    return items.reduce((sum, i) => {
      const product = PRODUCTS.find(p => p.id === i.id);
      return product ? sum + product.price * i.qty : sum;
    }, 0);
  },

  /**
   * Update cart badge in navbar
   */
  updateCountBadge() {
    const badge = document.getElementById('cartCount');
    if (!badge) return;
    const count = Cart.totalCount();
    badge.textContent = count;
    badge.classList.toggle('hidden', count === 0);
    // Animate bump
    badge.classList.remove('bump');
    void badge.offsetWidth; // reflow
    badge.classList.add('bump');
  }
};

// Initialize badge on page load
document.addEventListener('DOMContentLoaded', () => Cart.updateCountBadge());
