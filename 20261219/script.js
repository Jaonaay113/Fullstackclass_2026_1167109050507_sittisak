const products = [
  { id: 1, name: "Lavender Snow Globe", category: "decor", price: 490, icon: "❄" },
  { id: 2, name: "Velvet Ribbon Box", category: "gift", price: 690, icon: "✦" },
  { id: 3, name: "Midnight Candle", category: "home", price: 390, icon: "◌" },
  { id: 4, name: "Silver Star Ornament", category: "decor", price: 250, icon: "★" },
  { id: 5, name: "Winter Treat Basket", category: "gift", price: 850, icon: "✧" },
  { id: 6, name: "Plush Snow Mug", category: "home", price: 320, icon: "☕" },
];

const categoryNames = {
  decor: "ของตกแต่ง",
  gift: "ของขวัญ",
  home: "ของใช้บ้าน",
};

const productGrid = document.querySelector("#product-grid");
const categoryFilter = document.querySelector("#category-filter");
const productForm = document.querySelector("#product-form");
const cartPanel = document.querySelector("#cart-panel");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartToggle = document.querySelector(".cart-toggle");
const cartClose = document.querySelector(".cart-close");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector("#cart-total");
const toast = document.querySelector("#toast");
const snowToggle = document.querySelector("#snow-toggle");

let cart = [];
let toastTimer;
let snowEnabled = true;
let snowAnimation;
let snowCanvas;
let snowContext;
let snowflakes = [];

function createSnow() {
  snowCanvas = document.createElement("canvas");
  snowCanvas.className = "snow-canvas";
  snowCanvas.setAttribute("aria-hidden", "true");
  document.body.append(snowCanvas);
  snowContext = snowCanvas.getContext("2d");

  resizeSnow();
  window.addEventListener("resize", resizeSnow);
  animateSnow();
}

function resizeSnow() {
  if (!snowCanvas) return;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  snowCanvas.width = window.innerWidth * pixelRatio;
  snowCanvas.height = window.innerHeight * pixelRatio;
  snowCanvas.style.width = `${window.innerWidth}px`;
  snowCanvas.style.height = `${window.innerHeight}px`;
  snowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const targetCount = Math.min(150, Math.max(55, Math.floor(window.innerWidth / 10)));
  snowflakes = Array.from({ length: targetCount }, createSnowflake);
}

function createSnowflake() {
  return {
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 2.4 + 0.8,
    speed: Math.random() * 0.9 + 0.35,
    drift: Math.random() * 0.7 - 0.35,
    opacity: Math.random() * 0.55 + 0.25,
  };
}

function animateSnow() {
  if (!snowEnabled) return;

  snowContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  snowContext.fillStyle = "#ffffff";

  snowflakes.forEach((flake) => {
    flake.y += flake.speed;
    flake.x += flake.drift;

    if (flake.y > window.innerHeight + flake.radius) {
      flake.y = -flake.radius;
      flake.x = Math.random() * window.innerWidth;
    }
    if (flake.x > window.innerWidth + flake.radius) flake.x = -flake.radius;
    if (flake.x < -flake.radius) flake.x = window.innerWidth + flake.radius;

    snowContext.globalAlpha = flake.opacity;
    snowContext.beginPath();
    snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    snowContext.fill();
  });

  snowContext.globalAlpha = 1;
  snowAnimation = requestAnimationFrame(animateSnow);
}

function setSnowEnabled(enabled) {
  snowEnabled = enabled;
  snowToggle.setAttribute("aria-pressed", String(enabled));
  snowToggle.setAttribute("aria-label", enabled ? "ปิดเอฟเฟกหิมะตก" : "เปิดเอฟเฟกหิมะตก");
  snowToggle.querySelector(".snow-toggle-label").textContent = enabled ? "หิมะตก" : "เปิดหิมะ";

  if (enabled) {
    animateSnow();
  } else {
    cancelAnimationFrame(snowAnimation);
    snowContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function formatPrice(price) {
  return `฿${Number(price).toLocaleString("th-TH")}`;
}

function renderProducts() {
  const selectedCategory = categoryFilter.value;
  const visibleProducts =
    selectedCategory === "all"
      ? products
      : products.filter((product) => product.category === selectedCategory);

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <div class="product-art">
            <span class="product-icon" aria-hidden="true">${product.icon}</span>
          </div>
          <div class="product-info">
            <p class="product-category">${categoryNames[product.category]}</p>
            <h3 class="product-name">${escapeHtml(product.name)}</h3>
            <div class="product-bottom">
              <span class="product-price">${formatPrice(product.price)}</span>
              <button class="add-cart" type="button" data-id="${product.id}">
                Add to cart
              </button>
            </div>
          </div>
        </article>
      `,
    )
    .join("");
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  cart.push(product);
  renderCart();
  showToast(`${product.name} ถูกเพิ่มในตะกร้า`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  renderCart();
}

function renderCart() {
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartCount.textContent = cart.length;
  cartCount.setAttribute("aria-label", `จำนวนสินค้าในตะกร้า ${cart.length} ชิ้น`);
  cartTotal.textContent = formatPrice(total);

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">ตะกร้ายังว่างอยู่<br />เลือกของขวัญที่คุณชอบก่อนนะ</p>';
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item, index) => `
        <div class="cart-item">
          <div class="cart-item-art" aria-hidden="true">${item.icon}</div>
          <div>
            <p class="cart-item-name">${escapeHtml(item.name)}</p>
            <p class="cart-item-price">${formatPrice(item.price)}</p>
          </div>
          <button class="cart-item-remove" type="button" data-remove="${index}" aria-label="ลบ ${escapeHtml(item.name)}">
            ×
          </button>
        </div>
      `,
    )
    .join("");
}

function openCart() {
  cartPanel.classList.add("open");
  cartBackdrop.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  cartToggle.setAttribute("aria-expanded", "true");
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartBackdrop.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  cartToggle.setAttribute("aria-expanded", "false");
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

categoryFilter.addEventListener("change", renderProducts);

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-cart");
  if (!button) return;
  addToCart(Number(button.dataset.id));
});

productForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(productForm);
  const name = data.get("name").trim();
  const category = data.get("category");
  const price = Number(data.get("price"));

  if (!name || !category || !Number.isFinite(price) || price <= 0) return;

  products.push({
    id: Date.now(),
    name,
    category,
    price,
    icon: category === "decor" ? "✦" : category === "gift" ? "✧" : "◌",
  });

  productForm.reset();
  categoryFilter.value = "all";
  renderProducts();
  showToast(`${name} ถูกเพิ่มเข้าสู่สินค้า`);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  removeFromCart(Number(button.dataset.remove));
});

cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
snowToggle.addEventListener("click", () => setSnowEnabled(!snowEnabled));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCart();
});

renderProducts();
renderCart();
createSnow();
