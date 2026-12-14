const products = [
  { id: 1, name: "The Birthday Bliss", category: "birthday", price: 1899, label: "Bestseller", image: "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85", description: "A joyful celebration box with gourmet bites, a scented candle, a keepsake card and birthday surprises." },
  { id: 2, name: "Self Care Sunday", category: "beauty", price: 1499, label: "New", image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=85", description: "Slow down with botanical skincare, calming tea, a soy candle and soft little comforts." },
  { id: 3, name: "The Two of Us", category: "couple", price: 2499, label: "Popular", image: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=85", description: "Made for shared moments: two keepsakes, sweet treats and a personalised note." },
  { id: 4, name: "Create Their Hamper", category: "custom", price: 1299, label: "Custom", image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85", description: "Build a thoughtful gift with your choice of colours, messages and handpicked favourites." },
  { id: 5, name: "Golden Hour", category: "beauty", price: 1799, label: "", image: "https://images.unsplash.com/photo-1615397328687-ca91bcbaec1e?auto=format&fit=crop&w=900&q=85", description: "Warm, glowing and beautifully curated with fragrance, florals and small delights." },
  { id: 6, name: "Sweetest Wishes", category: "birthday", price: 999, label: "", image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=85", description: "A bright little gift filled with chocolates, confetti and cheerful birthday wishes." },
  { id: 7, name: "Forever & Always", category: "couple", price: 2199, label: "Limited", image: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=900&q=85", description: "A romantic hamper for anniversaries, milestones and everyday declarations of love." },
  { id: 8, name: "Notes for You", category: "custom", price: 1399, label: "", image: "https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=900&q=85", description: "A personal keepsake box with meaningful notes, sweet treats and a custom cover." }
];

let cart = JSON.parse(localStorage.getItem("hamprrCart") || "[]");
const productGrid = document.getElementById("productGrid");

function formatPrice(price) {
  return `₹${price.toLocaleString("en-IN")}`;
}

function renderProducts(category = "all") {
  const filtered = category === "all" ? products : products.filter(product => product.category === category);
  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card" data-id="${product.id}">
      <div class="product-image" role="button" tabindex="0" aria-label="View ${product.name}">
        ${product.label ? `<span class="badge">${product.label}</span>` : ""}
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <button class="quick-add" data-id="${product.id}">Add to hamper</button>
      </div>
      <div class="product-info"><div><h3>${product.name}</h3><p>${categoryLabel(product.category)}</p></div><strong>${formatPrice(product.price)}</strong></div>
    </article>
  `).join("");
}

function categoryLabel(category) {
  return { birthday: "Birthday hamper", beauty: "Beauty hamper", couple: "Couple gift", custom: "Customised gift" }[category];
}

renderProducts();
updateCart();

document.querySelectorAll(".pill").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".pill").forEach(pill => pill.classList.remove("active"));
    button.classList.add("active");
    renderProducts(button.dataset.category);
  });
});

document.querySelectorAll(".occasion-card, .finder-steps button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".pill").forEach(pill => pill.classList.toggle("active", pill.dataset.category === button.dataset.category));
    renderProducts(button.dataset.category);
    document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
  });
});

productGrid.addEventListener("click", event => {
  const quickAdd = event.target.closest(".quick-add");
  const image = event.target.closest(".product-image");
  if (quickAdd) {
    event.stopPropagation();
    addToCart(Number(quickAdd.dataset.id));
  } else if (image) {
    openProduct(Number(image.closest(".product-card").dataset.id));
  }
});

function openProduct(id) {
  const product = products.find(item => item.id === id);
  document.getElementById("modalContent").innerHTML = `
    <div class="product-detail">
      <div class="product-detail-image"><img src="${product.image}" alt="${product.name}"></div>
      <div class="product-detail-copy"><p class="eyebrow coral">${categoryLabel(product.category)}</p><h2>${product.name}</h2><div class="price">${formatPrice(product.price)}</div><p>${product.description}</p><p><strong>In stock</strong><br>Ships in 1–2 working days</p><button class="primary-button" id="modalAdd" data-id="${product.id}">Add to hamper</button></div>
    </div>`;
  document.getElementById("productModal").showModal();
  document.getElementById("modalAdd").addEventListener("click", () => {
    addToCart(id);
    document.getElementById("productModal").close();
  });
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  cart.push(product);
  updateCart();
  openCart();
}

function updateCart() {
  localStorage.setItem("hamprrCart", JSON.stringify(cart));
  document.getElementById("cartCount").textContent = cart.length;
  const items = document.getElementById("cartItems");
  if (!cart.length) {
    items.innerHTML = '<p class="empty-cart">Your hamper is waiting to be filled.</p>';
  } else {
    items.innerHTML = cart.map((item, index) => `
      <div class="cart-item"><div class="cart-thumb"><img src="${item.image}" alt="${item.name}"></div><div><h4>${item.name}</h4><p>${formatPrice(item.price)}</p></div><button class="remove-item" data-index="${index}" aria-label="Remove item">×</button></div>
    `).join("");
  }
  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
  document.getElementById("cartSubtotal").textContent = formatPrice(subtotal);
  document.getElementById("cartFooter").style.display = cart.length ? "block" : "none";
}

document.getElementById("cartItems").addEventListener("click", event => {
  const remove = event.target.closest(".remove-item");
  if (remove) {
    cart.splice(Number(remove.dataset.index), 1);
    updateCart();
  }
});

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
  document.getElementById("overlay").classList.add("show");
}
function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
  document.getElementById("overlay").classList.remove("show");
}

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("overlay").addEventListener("click", closeCart);
document.getElementById("closeModal").addEventListener("click", () => document.getElementById("productModal").close());
document.getElementById("accountButton").addEventListener("click", () => document.getElementById("accountModal").showModal());
document.getElementById("closeAccount").addEventListener("click", () => document.getElementById("accountModal").close());
document.querySelectorAll(".account-tabs button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".account-tabs button").forEach(tab => tab.classList.remove("active"));
    document.querySelectorAll(".account-panel").forEach(panel => panel.classList.remove("active"));
    button.classList.add("active");
    document.getElementById(button.dataset.accountTab).classList.add("active");
  });
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  closeCart();
  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
  document.getElementById("checkoutItems").innerHTML = cart.map(item => `<div class="summary-item"><span>${item.name}</span><strong>${formatPrice(item.price)}</strong></div>`).join("");
  document.getElementById("checkoutTotal").textContent = formatPrice(subtotal);
  document.getElementById("checkoutModal").showModal();
});
document.getElementById("closeCheckout").addEventListener("click", () => document.getElementById("checkoutModal").close());
document.getElementById("placeOrder").addEventListener("click", () => {
  document.getElementById("checkoutModal").close();
  cart = [];
  updateCart();
  document.getElementById("successModal").showModal();
});
document.getElementById("closeSuccess").addEventListener("click", () => document.getElementById("successModal").close());

document.getElementById("menuButton").addEventListener("click", () => document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll(".nav a").forEach(link => link.addEventListener("click", () => {
  document.querySelectorAll(".nav a").forEach(item => item.classList.remove("active"));
  link.classList.add("active");
  document.getElementById("mainNav").classList.remove("open");
}));
document.querySelector(".announcement button").addEventListener("click", () => document.querySelector(".announcement").style.display = "none");

document.querySelector('a[href="#admin"]').addEventListener("click", event => {
  event.preventDefault();
  document.getElementById("adminModal").showModal();
});
document.getElementById("closeAdmin").addEventListener("click", () => document.getElementById("adminModal").close());
