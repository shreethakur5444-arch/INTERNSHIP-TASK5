/* =========================================================
   ApexTech Capstone Project — script.js (Task 5)
   Features: Store Catalog, Filter/Sort, Cart + LocalStorage,
   Blog Interactions, Feedback Form & Mobile Drawer.
   ========================================================= */

// ---------- DATASETS ----------
const PRODUCTS = [
  { id: 1, title: "Apex Wireless Headphones", category: "Audio", price: 99.99, rating: 4.8, emoji: "🎧", tag: "Hot Seller" },
  { id: 2, title: "Pro Smart Fitness Watch", category: "Wearables", price: 149.50, rating: 4.7, emoji: "⌚", tag: "New" },
  { id: 3, title: "Ergonomic Mechanical Keyboard", category: "Computing", price: 119.00, rating: 4.9, emoji: "⌨️", tag: "Popular" },
  { id: 4, title: "Fast Wireless Charging Pad", category: "Accessories", price: 29.99, rating: 4.4, emoji: "⚡", tag: "" },
  { id: 5, title: "Active Noise-Canceling Earbuds", category: "Audio", price: 79.99, rating: 4.6, emoji: "🎙️", tag: "Sale" },
  { id: 6, title: "Ultra HD Web Camera 4K", category: "Computing", price: 89.99, rating: 4.5, emoji: "📷", tag: "" },
  { id: 7, title: "Portable Bluetooth Speaker", category: "Audio", price: 49.99, rating: 4.3, emoji: "🔊", tag: "" },
  { id: 8, title: "USB-C Multiport Adapter", category: "Accessories", price: 34.99, rating: 4.6, emoji: "🔌", tag: "" }
];

const ARTICLES = [
  {
    id: 101,
    title: "10 Core Rules for High-Performance Front-End Web Apps",
    date: "July 20, 2026",
    snippet: "Discover key optimization techniques including image lazy loading, CSS minification, and DOM tree reductions.",
    likes: 42
  },
  {
    id: 102,
    title: "Mastering Cross-Browser Media Queries & Responsive Layouts",
    date: "July 18, 2026",
    snippet: "How to use fluid typography, CSS Grid, and clamp() to build layout systems that look flawless on all viewports.",
    likes: 38
  },
  {
    id: 103,
    title: "State Management with HTML5 LocalStorage & Vanilla JS",
    date: "July 15, 2026",
    snippet: "Build robust, persistent user carts and app preferences without relying on heavy external dependencies.",
    likes: 56
  }
];

// ---------- STATE ----------
let cart = JSON.parse(localStorage.getItem("apex_capstone_cart")) || [];

// ---------- INITIALIZATION ----------
document.addEventListener("DOMContentLoaded", () => {
  renderStore(PRODUCTS);
  renderArticles(ARTICLES);
  updateCartUI();
});

// ---------- STORE RENDER & FILTER ----------
function renderStore(items) {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
        🔍 No matching products found. Try adjusting your filter or search terms.
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(product => `
    <div class="product-card">
      <div class="product-image-wrap">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <span>${product.emoji}</span>
      </div>
      <div class="product-info">
        <span class="product-cat">${product.category}</span>
        <h3 class="product-title">${product.title}</h3>
        <div style="font-size: 0.85rem; color: #f59e0b; margin-bottom: 8px;">
          ★ ${product.rating} / 5.0
        </div>
        <div class="product-meta">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          <button class="add-cart-btn" onclick="addToCart(${product.id})">+ Add</button>
        </div>
      </div>
    </div>
  `).join("");
}

function filterStore() {
  const searchQuery = document.getElementById("store-search").value.toLowerCase().trim();
  const category = document.getElementById("category-filter").value;
  const sortBy = document.getElementById("sort-filter").value;

  let filtered = PRODUCTS.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery) || p.category.toLowerCase().includes(searchQuery);
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  // Sorting
  if (sortBy === "price-low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  renderStore(filtered);
}

// ---------- ARTICLES RENDER & INTERACTION ----------
function renderArticles(list) {
  const grid = document.getElementById("articles-grid");
  if (!grid) return;

  grid.innerHTML = list.map(art => `
    <article class="article-card">
      <span class="article-date">📅 ${art.date}</span>
      <h3 class="article-title">${art.title}</h3>
      <p class="article-snippet">${art.snippet}</p>
      <div class="article-footer">
        <button class="like-btn" onclick="likeArticle(${art.id}, this)">❤️ <span class="like-count">${art.likes}</span> Likes</button>
        <span style="color: var(--primary); font-weight: 600; cursor: pointer;">Read More &rarr;</span>
      </div>
    </article>
  `).join("");
}

function likeArticle(id, btn) {
  const countSpan = btn.querySelector(".like-count");
  if (countSpan) {
    let currentLikes = parseInt(countSpan.textContent, 10);
    countSpan.textContent = currentLikes + 1;
    btn.style.transform = "scale(1.1)";
    setTimeout(() => btn.style.transform = "scale(1)", 200);
  }
}

// ---------- CART SYSTEM ----------
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existingIndex = cart.findIndex(item => item.id === productId);
  if (existingIndex > -1) {
    cart[existingIndex].quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  updateCartUI();
  toggleCartDrawer(true);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem("apex_capstone_cart", JSON.stringify(cart));
}

function updateCartUI() {
  // Update badge count
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartCountEl = document.getElementById("cart-count");
  if (cartCountEl) cartCountEl.textContent = totalCount;

  // Render items in drawer
  const container = document.getElementById("cart-items");
  const totalPriceEl = document.getElementById("cart-total-price");

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); margin-top: 40px;">
        🛒 Your cart is currently empty.
      </div>
    `;
    if (totalPriceEl) totalPriceEl.textContent = "$0.00";
    return;
  }

  let totalSum = 0;
  container.innerHTML = cart.map(item => {
    const itemTotal = item.price * item.quantity;
    totalSum += itemTotal;

    return `
      <div class="cart-item">
        <span class="cart-item-emoji">${item.emoji}</span>
        <div class="cart-item-details">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)} &times; ${item.quantity}</div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart(${item.id})" aria-label="Remove item">✕</button>
      </div>
    `;
  }).join("");

  if (totalPriceEl) totalPriceEl.textContent = `$${totalSum.toFixed(2)}`;
}

function toggleCartDrawer(forceOpen = false) {
  const overlay = document.getElementById("cart-overlay");
  const drawer = document.getElementById("cart-drawer");

  if (!overlay || !drawer) return;

  if (forceOpen || !drawer.classList.contains("active")) {
    overlay.classList.add("active");
    drawer.classList.add("active");
  } else {
    overlay.classList.remove("active");
    drawer.classList.remove("active");
  }
}

function checkoutCart() {
  if (cart.length === 0) {
    alert("Your cart is empty! Add products before checking out.");
    return;
  }
  alert("🎉 Thank you for trying out the Task 5 Capstone Store! Order processing simulated successfully.");
  clearCart();
  toggleCartDrawer(false);
}

// ---------- UI NAVIGATION & FORM ----------
function toggleMobileMenu() {
  const navLinks = document.getElementById("nav-links");
  if (navLinks) {
    navLinks.classList.toggle("active");
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  const alertEl = document.getElementById("form-alert");
  if (alertEl) {
    alertEl.textContent = "✅ Thank you! Your feedback has been recorded for Task 5 evaluation.";
    alertEl.className = "form-alert success";
    event.target.reset();

    setTimeout(() => {
      alertEl.style.display = "none";
    }, 4000);
  }
}
