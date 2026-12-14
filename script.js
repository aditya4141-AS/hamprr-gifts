const SUPABASE_URL = "https://jcgnyxwkjrvvwxitklsw.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_2v8ZSGXU0kpC2Bmot6xTBA_D8RqqQWL";
const ADMIN_EMAIL = "trendora4441@gmail.com";
const hamprrSessionKey = "hamprrAdminSession";
function hamprrSession() {
  try { return JSON.parse(localStorage.getItem(hamprrSessionKey) || "null"); } catch { return null; }
}
const hamprrClient = {
  auth: {
    async getSession() {
      const session = hamprrSession();
      return { data: { session } };
    },
    async signInWithPassword({ email, password }) {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { "apikey": SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) return { data: null, error: data };
      localStorage.setItem(hamprrSessionKey, JSON.stringify(data));
      return { data: { user: data.user }, error: null };
    },
    async signOut() {
      localStorage.removeItem(hamprrSessionKey);
      return { error: null };
    }
  },
  from(table) {
    return {
      insert(payload) {
        const session = hamprrSession();
        return fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
          method: "POST",
          headers: {
            "apikey": SUPABASE_PUBLISHABLE_KEY,
            "Authorization": `Bearer ${session?.access_token || SUPABASE_PUBLISHABLE_KEY}`,
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
          },
          body: JSON.stringify(payload)
        }).then(async response => ({ error: response.ok ? null : await response.json() }));
      },
      select(columns = "*") {
        let url = `${SUPABASE_URL}/rest/v1/${table}?select=${encodeURIComponent(columns)}`;
        const session = hamprrSession();
        return {
          order(column, options) {
            url += `&order=${encodeURIComponent(column)}.${options?.ascending === false ? "desc" : "asc"}`;
            return fetch(url, {
              headers: {
                "apikey": SUPABASE_PUBLISHABLE_KEY,
                "Authorization": `Bearer ${session?.access_token || SUPABASE_PUBLISHABLE_KEY}`
              }
            }).then(async response => ({ data: response.ok ? await response.json() : null, error: response.ok ? null : await response.json() }));
          }
        };
      }
    };
  }
};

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
let orderQrs = JSON.parse(localStorage.getItem("hamprrOrderQrs") || "{}");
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
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const pincode = document.getElementById("customerPincode").value.trim();
  if (!name || !phone || !address || !pincode) {
    alert("Please fill name, phone, address and PIN code.");
    return;
  }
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
    status: "New"
  };
  orders.unshift(order);
  localStorage.setItem("hamprrOrders", JSON.stringify(orders));
  if (hamprrClient) {
    hamprrClient.from("orders").insert({
      id: order.id,
      customer_name: order.name,
      phone: order.phone,
      email: order.email,
      address: order.address,
      pincode: order.pincode,
      items: order.items,
      subtotal: order.subtotal,
      status: "New"
    }).then(({ error }) => {
      if (error) console.error("Could not save order:", error.message);
    });
  }
  updateAdmin();

  async function openAdminLogin() {
    if (!hamprrClient) {
      alert("Secure admin service is unavailable.");
      return;
    }
    const { data } = await hamprrClient.auth.getSession();
    const sessionEmail = data?.session?.user?.email?.toLowerCase();
    if (sessionEmail === ADMIN_EMAIL) {
      await loadSecureAdminData();
      document.getElementById("adminModal").showModal();
      return;
    }
    document.querySelectorAll(".account-tabs button").forEach(tab => tab.classList.toggle("active", tab.dataset.accountTab === "login"));
    document.querySelectorAll(".account-panel").forEach(panel => panel.classList.toggle("active", panel.id === "login"));
    document.getElementById("accountModal").showModal();
  }

  async function loadSecureAdminData() {
    if (!hamprrClient) return;
    const { data: secureOrders, error } = await hamprrClient
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && secureOrders) {
      orders = secureOrders.map(order => ({
        id: order.id,
        date: order.created_at ? new Date(order.created_at).toLocaleString("en-IN") : "",
        name: order.customer_name,
        phone: order.phone,
        email: order.email,
        address: order.address,
        pincode: order.pincode,
        items: order.items || [],
        subtotal: order.subtotal,
        status: order.status || "New"
      }));
      localStorage.setItem("hamprrOrders", JSON.stringify(orders));
      updateAdmin();
    }
  }

  document.getElementById("adminLoginButton").addEventListener("click", async () => {
    if (!hamprrClient) {
      alert("Secure admin service is unavailable.");
      return;
    }
    const email = document.getElementById("adminEmail").value.trim().toLowerCase();
    const password = document.getElementById("adminPassword").value;
    if (!email || !password) {
      alert("Enter your admin email and password.");
      return;
    }
    const { data, error } = await hamprrClient.auth.signInWithPassword({ email, password });
    if (error) {
      alert("Login failed. Check your credentials.");
      return;
    }
    if (data.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
      await hamprrClient.auth.signOut();
      alert("This account is not authorized for the HAMPRR admin panel.");
      return;
    }
    document.getElementById("accountModal").close();
    await loadSecureAdminData();
    document.getElementById("adminModal").showModal();
  });

  async function openAdminLogin() {
    if (!hamprrClient) {
      alert("Secure admin service is unavailable.");
      return;
    }
    const { data } = await hamprrClient.auth.getSession();
    const sessionEmail = data?.session?.user?.email?.toLowerCase();
    if (sessionEmail === ADMIN_EMAIL) {
      await loadSecureAdminData();
      document.getElementById("adminModal").showModal();
      return;
    }
    document.querySelectorAll(".account-tabs button").forEach(tab => tab.classList.toggle("active", tab.dataset.accountTab === "login"));
    document.querySelectorAll(".account-panel").forEach(panel => panel.classList.toggle("active", panel.id === "login"));
    document.getElementById("accountModal").showModal();
  }

  async function loadSecureAdminData() {
    if (!hamprrClient) return;
    const { data: secureOrders, error } = await hamprrClient
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && secureOrders) {
      orders = secureOrders.map(order => ({
        id: order.id,
        date: order.created_at ? new Date(order.created_at).toLocaleString("en-IN") : "",
        name: order.customer_name,
        phone: order.phone,
        email: order.email,
        address: order.address,
        pincode: order.pincode,
        items: order.items || [],
        subtotal: order.subtotal,
        status: order.status || "New"
      }));
      localStorage.setItem("hamprrOrders", JSON.stringify(orders));
      updateAdmin();
    }
  }

  document.getElementById("adminLoginButton").addEventListener("click", async () => {
    if (!hamprrClient) {
      alert("Secure admin service is unavailable.");
      return;
    }
    const email = document.getElementById("adminEmail").value.trim().toLowerCase();
    const password = document.getElementById("adminPassword").value;
    if (!email || !password) {
      alert("Enter your admin email and password.");
      return;
    }
    const { data, error } = await hamprrClient.auth.signInWithPassword({ email, password });
    if (error) {
      alert("Login failed. Check your credentials.");
      return;
    }
    if (data.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
      await hamprrClient.auth.signOut();
      alert("This account is not authorized for the HAMPRR admin panel.");
      return;
    }
    document.getElementById("accountModal").close();
    await loadSecureAdminData();
    document.getElementById("adminModal").showModal();
  });

  document.getElementById("accountModal").addEventListener("close", async () => {
    if (!hamprrClient) return;
    const { data } = await hamprrClient.auth.getSession();
    if (data?.session?.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
      document.getElementById("adminPassword").value = "";
    }
  });

  async function loadPublicProducts() {
    if (!hamprrClient) return;
    const { data, error } = await hamprrClient
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data && data.length) {
      products = data.map(product => ({
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        label: product.label || "",
        description: product.description || "",
        image: product.image
      }));
      renderProducts();
    }
  }

  loadPublicProducts();
  document.getElementById("checkoutModal").close();
  cart = [];
  updateCart();
  document.getElementById("successModal").querySelector("h2").textContent = "Order received!";
  document.getElementById("successModal").querySelector("p").innerHTML = `Your order <strong>#${order.id}</strong> is with HAMPRR. The seller will contact you and share the payment QR.`;
  document.getElementById("successModal").showModal();

  const message = encodeURIComponent(
    `New HAMPRR order ${order.id}\nName: ${order.name}\nPhone: ${order.phone}\nEmail: ${order.email || "Not provided"}\nAddress: ${order.address}, ${order.pincode}\nItems:\n${order.items.map(item => `- ${item.name} (${formatPrice(item.price)})`).join("\n")}\nTotal: ${formatPrice(order.subtotal)}`
  );
  window.open(`https://wa.me/917665730056?text=${message}`, "_blank");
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
  document.querySelectorAll(".account-tabs button").forEach(tab => tab.classList.toggle("active", tab.dataset.accountTab === "login"));
  document.querySelectorAll(".account-panel").forEach(panel => panel.classList.toggle("active", panel.id === "login"));
  const loginButton = document.getElementById("adminLoginButton");
  loginButton.onclick = async () => {
    const email = document.getElementById("adminEmail").value.trim().toLowerCase();
    const password = document.getElementById("adminPassword").value;
    if (!email || !password) {
      alert("Enter your admin email and password.");
      return;
    }
    const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { "apikey": SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const auth = await response.json();
    if (!response.ok || auth.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
      alert("Login failed or account is not authorized.");
      return;
    }
    localStorage.setItem(hamprrSessionKey, JSON.stringify(auth));
    document.getElementById("accountModal").close();
    document.getElementById("adminModal").showModal();
  };
  document.getElementById("accountModal").showModal();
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
    <div class="order-row" data-order-id="${order.id}">
      <div><strong>${order.id}</strong><p>${order.date}</p><p>${order.name} · ${order.phone}</p><p>${order.email || "No email"}</p><p>${order.address}, ${order.pincode}</p><p>${order.items.map(item => item.name).join(", ")}</p><strong>${formatPrice(order.subtotal)}</strong></div>
      <div class="order-actions">
        ${orderQrs[order.id] ? `<img src="${orderQrs[order.id]}" alt="Payment QR for ${order.id}">` : "<span>QR not uploaded</span>"}
        <input type="file" accept="image/*" class="order-qr-file" aria-label="Upload QR for ${order.id}">
        <button type="button" class="send-order-qr" data-order-id="${order.id}" ${orderQrs[order.id] ? "" : "disabled"}>Send QR via WhatsApp</button>
      </div>
    </div>
  `).join("") : "<p>No orders yet.</p>";
  document.getElementById("adminCustomers").innerHTML = uniqueCustomers.size ? [...uniqueCustomers].map(phone => {
    const order = orders.find(item => item.phone === phone);
    return `<div class="order-row"><div><strong>${order.name}</strong><p>${order.phone}</p><p>${order.email || "No email"}</p><p>${order.address}, ${order.pincode}</p></div></div>`;
  }).join("") : "<p>No customer records yet.</p>";
}

document.getElementById("adminOrders").addEventListener("change", event => {
  const input = event.target.closest(".order-qr-file");
  if (!input || !input.files[0]) return;
  const row = input.closest(".order-row");
  const orderId = row.dataset.orderId;
  const reader = new FileReader();
  reader.onload = () => {
    orderQrs[orderId] = reader.result;
    localStorage.setItem("hamprrOrderQrs", JSON.stringify(orderQrs));
    updateAdmin();
  };
  reader.readAsDataURL(input.files[0]);
});

document.getElementById("adminOrders").addEventListener("click", event => {
  const button = event.target.closest(".send-order-qr");
  if (!button) return;
  const order = orders.find(item => item.id === button.dataset.orderId);
  if (!order || !orderQrs[order.id]) return;
  const phone = String(order.phone).replace(/\D/g, "");
  const normalizedPhone = phone.startsWith("91") ? phone : `91${phone}`;
  const message = encodeURIComponent(
    `Hello ${order.name}, your HAMPRR payment QR for order ${order.id} (${formatPrice(order.subtotal)}) is ready. Please complete payment and keep the screenshot for confirmation.`
  );
  window.open(`https://wa.me/${normalizedPhone}?text=${message}`, "_blank");
  window.open(orderQrs[order.id], "_blank");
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
    if (hamprrClient) {
      hamprrClient.from("products").insert({
        name,
        price,
        label: "New",
        category,
        image: image || "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=85",
        description
      }).then(({ error }) => {
        if (error) alert(`Product could not be saved securely: ${error.message}`);
      });
    }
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
