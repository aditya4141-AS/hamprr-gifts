let products = JSON.parse(localStorage.getItem("hamprrProducts") || "null") || [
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
let orders = JSON.parse(localStorage.getItem("hamprrOrders") || "[]");
let paymentQr = localStorage.getItem("hamprrPaymentQr") || "";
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
  const qr = document.getElementById("paymentQr");
  const qrMissing = document.getElementById("paymentQrMissing");
  if (paymentQr) {
    qr.src = paymentQr;
    qr.hidden = false;
    qrMissing.hidden = true;
  } else {
    qr.hidden = true;
    qrMissing.hidden = false;
  }
  document.getElementById("checkoutModal").showModal();
});
document.getElementById("closeCheckout").addEventListener("click", () => document.getElementById("checkoutModal").close());
document.getElementById("placeOrder").addEventListener("click", () => {
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const pincode = document.getElementById("customerPincode").value.trim();
  if (!name || !phone || !address || !pincode) {
    alert("Please fill name, phone, address and PIN code.");
    return;
  }
  const proofInput = document.getElementById("paymentProof");
  const saveOrder = proofData => {
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const order = {
      id: `HAM-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleString("en-IN"),
      name,
      phone,
      email: document.getElementById("customerEmail").value.trim(),
      address,
      pincode,
      items: cart.map(item => ({ name: item.name, price: item.price })),
      subtotal,
      paymentProof: proofData
    };
    orders.unshift(order);
    localStorage.setItem("hamprrOrders", JSON.stringify(orders));
    updateAdmin();
    document.getElementById("checkoutModal").close();
    cart = [];
    updateCart();
    document.getElementById("successModal").querySelector("p").innerHTML = `Your order <strong>#${order.id}</strong> has been received.`;
    document.getElementById("successModal").showModal();

    const message = encodeURIComponent(
      `New HAMPRR order ${order.id}\nName: ${order.name}\nPhone: ${order.phone}\nAddress: ${order.address}, ${order.pincode}\nItems: ${order.items.map(item => item.name).join(", ")}\nTotal: ${formatPrice(order.subtotal)}`
    );
    window.open(`https://wa.me/917665730056?text=${message}`, "_blank");
  };
  if (proofInput.files && proofInput.files[0]) {
    const reader = new FileReader();
    reader.onload = () => saveOrder(reader.result);
    reader.readAsDataURL(proofInput.files[0]);
  } else {
    saveOrder("");
  }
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

document.querySelectorAll(".admin-sidebar button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".admin-sidebar button").forEach(tab => tab.classList.remove("active"));
    document.querySelectorAll(".admin-panel").forEach(panel => panel.classList.remove("active"));
    button.classList.add("active");
    document.getElementById(`admin-${button.dataset.adminTab}`).classList.add("active");
  });
});

function updateAdmin() {
  const uniqueCustomers = new Set(orders.map(order => order.phone));
  const revenue = orders.reduce((sum, order) => sum + order.subtotal, 0);
  document.getElementById("adminRevenue").textContent = formatPrice(revenue);
  document.getElementById("adminOrderCount").textContent = orders.length;
  document.getElementById("adminCustomerCount").textContent = uniqueCustomers.size;
  document.getElementById("adminOrders").innerHTML = orders.length ? orders.map(order => `
    <div class="order-row"><div><strong>${order.id}</strong><p>${order.date}</p><p>${order.name} · ${order.phone}</p><p>${order.address}, ${order.pincode}</p><p>${order.items.map(item => item.name).join(", ")}</p><strong>${formatPrice(order.subtotal)}</strong></div>${order.paymentProof ? `<img src="${order.paymentProof}" alt="Payment proof">` : "<span>Awaiting proof</span>"}</div>
  `).join("") : "<p>No orders yet.</p>";
  document.getElementById("adminCustomers").innerHTML = uniqueCustomers.size ? [...uniqueCustomers].map(phone => {
    const order = orders.find(item => item.phone === phone);
    return `<div class="order-row"><div><strong>${order.name}</strong><p>${order.phone}</p><p>${order.email || "No email"}</p><p>${order.address}, ${order.pincode}</p></div></div>`;
  }).join("") : "<p>No customer records yet.</p>";
  document.getElementById("qrUrl").value = paymentQr && paymentQr.startsWith("http") ? paymentQr : "";
}

document.getElementById("saveQrButton").addEventListener("click", () => {
  const url = document.getElementById("qrUrl").value.trim();
  const file = document.getElementById("qrFile").files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      paymentQr = reader.result;
      localStorage.setItem("hamprrPaymentQr", paymentQr);
      alert("Payment QR saved.");
      updateAdmin();
    };
    reader.readAsDataURL(file);
  } else if (url) {
    paymentQr = url;
    localStorage.setItem("hamprrPaymentQr", paymentQr);
    alert("Payment QR saved.");
    updateAdmin();
  } else {
    alert("Add a QR image URL or upload an image.");
  }
});

document.getElementById("addProductButton").addEventListener("click", () => {
  const name = document.getElementById("newProductName").value.trim();
  const price = Number(document.getElementById("newProductPrice").value);
  const description = document.getElementById("newProductDescription").value.trim();
  const category = document.getElementById("newProductCategory").value;
  const file = document.getElementById("newProductImage").files[0];
  if (!name || !price || !description) {
    alert("Please enter product name, price and description.");
    return;
  }
  const saveProduct = image => {
    products.push({
      id: Date.now(),
      name,
      price,
      label: "New",
      category,
      image: image || "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=85",
      description
    });
    localStorage.setItem("hamprrProducts", JSON.stringify(products));
    renderProducts(category);
    document.querySelectorAll(".pill").forEach(pill => {
      pill.classList.toggle("active", pill.dataset.category === category);
    });
    document.getElementById("newProductName").value = "";
    document.getElementById("newProductPrice").value = "";
    document.getElementById("newProductDescription").value = "";
    alert("Product added.");
  };
  if (file) {
    const reader = new FileReader();
    reader.onload = () => saveProduct(reader.result);
    reader.readAsDataURL(file);
  } else {
    saveProduct("");
  }
});

updateAdmin();
