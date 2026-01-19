// Data & State
const products = [
  {
    id: 1,
    name: "Mechanical Keyboard",
    price: 45000,
    qty: 5,
    img: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400",
  },
  {
    id: 2,
    name: "Tech Hoodie",
    price: 18000,
    qty: 10,
    img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400",
  },
  {
    id: 3,
    name: "Exploit Guide",
    price: 5000,
    qty: 20,
    img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400",
  },
  {
    id: 4,
    name: "External SSD",
    price: 65000,
    qty: 3,
    img: "https://images.unsplash.com/photo-1597733336794-12d05021d510?w=400",
  },
  {
    id: 5,
    name: "Secure Backpack",
    price: 22000,
    qty: 7,
    img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
  },
];

let cart = [];
let deliveryFee = 2500;
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let orderHistory = JSON.parse(localStorage.getItem("orderHistory")) || [];

function showPage(pageId) {
  if (!currentUser && pageId !== "signup-page" && pageId !== "login-page")
    pageId = "login-page";
  document.querySelectorAll(".page").forEach((p) => (p.style.display = "none"));
  document.getElementById(pageId).style.display = "block";

  if (pageId === "home-page") renderProducts(products);
  if (pageId === "dashboard-page") syncDashboard();
  if (pageId === "cart-page") updateCartUI();
}

// User Logic
function handleSignup() {
  const user = {
    name: document.getElementById("reg-name").value,
    email: document.getElementById("reg-email").value,
    pass: document.getElementById("reg-pass").value,
    photo: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
  };
  if (!user.name || !user.email) return alert("Please fill in your details.");
  localStorage.setItem("userDB", JSON.stringify(user));
  alert("Account created! You can now sign in.");
  showPage("login-page");
}

function handleLogin() {
  const email = document.getElementById("log-email").value;
  const stored = JSON.parse(localStorage.getItem("userDB"));
  if (stored && email === stored.email) {
    currentUser = stored;
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    showPage("home-page");
  } else {
    alert("Invalid login details.");
  }
}

function syncDashboard() {
  document.getElementById("db-name").value = currentUser.name;
  document.getElementById("db-email").value = currentUser.email;
  document.getElementById("profile-img").src = currentUser.photo;
  renderHistory();
}

function updateUserData() {
  currentUser.name = document.getElementById("db-name").value;
  currentUser.email = document.getElementById("db-email").value;
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  localStorage.setItem("userDB", JSON.stringify(currentUser));
  alert("Profile information updated.");
}

function previewImage(event) {
  const reader = new FileReader();
  reader.onload = function () {
    document.getElementById("profile-img").src = reader.result;
    currentUser.photo = reader.result;
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
  };
  reader.readAsDataURL(event.target.files[0]);
}

// Shopping Logic
function renderProducts(data) {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = data
    .map((p) => {
      const inCart = cart.filter((i) => i.id === p.id).length;
      return `
      <div class="product-card">
          <img src="${p.img}">
          <div class="info">
              <div style="font-weight:bold;">${p.name}</div>
              <div style="color:var(--accent);">₦${p.price.toLocaleString()}</div>
              <div style="font-size:0.7rem;">Stock: <span id="s-${p.id}">${
        p.qty
      }</span></div>
              <div style="display:flex; gap:5px; margin-top:8px;">
                  <button class="btn-checkout" style="padding:5px; font-size:0.75rem;" onclick="addToCart(${
                    p.id
                  })">Add</button>
                  ${
                    inCart > 0
                      ? `<button class="btn-checkout" style="padding:5px; font-size:0.75rem; background:#444; color:white;" onclick="removeFromCart(${p.id})">Rem</button>`
                      : ""
                  }
              </div>
          </div>
      </div>`;
    })
    .join("");
}

function addToCart(id) {
  const p = products.find((x) => x.id === id);
  if (p.qty > 0) {
    p.qty--;
    cart.push({ ...p });
    updateUI();
  } else {
    alert("Sorry, this item is out of stock.");
  }
}

function removeFromCart(id) {
  const index = cart.findIndex((i) => i.id === id);
  if (index !== -1) {
    products.find((x) => x.id === id).qty++;
    cart.splice(index, 1);
    updateUI();
  }
}

function updateUI() {
  document.getElementById("cart-badge").innerText = cart.length;
  renderProducts(products);
  updateCartUI();
}

function updateCartUI() {
  const list = document.getElementById("cart-list");
  let itemsTotal = cart.reduce((s, i) => s + i.price, 0);
  let finalTotal = itemsTotal > 0 ? itemsTotal + deliveryFee : 0;
  document.getElementById("cart-total-amount").innerText =
    finalTotal.toLocaleString();

  list.innerHTML =
    cart.length === 0
      ? "<p style='text-align:center;'>Your cart is empty.</p>"
      : cart
          .map(
            (i) => `
          <div style="display:flex; justify-content:space-between; padding:10px; border-bottom:1px solid #333; font-size:0.9rem;">
              <span>${i.name}</span>
              <span>₦${i.price.toLocaleString()} <button onclick="removeFromCart(${
              i.id
            })" style="color:red; background:none; border:none; margin-left:10px;">X</button></span>
          </div>`
          )
          .join("");
}

// Order Logic
function confirmOrder() {
  const addr = document.getElementById("delivery-address").value;
  if (!addr || cart.length === 0)
    return alert("Please check your address and cart.");

  const ref = "ORD-" + Math.floor(Math.random() * 1000000);
  const totalStr = document.getElementById("cart-total-amount").innerText;

  // Save to History
  const orderRecord = {
    ref,
    date: new Date().toLocaleDateString(),
    total: totalStr,
    items: [...cart],
  };
  orderHistory.unshift(orderRecord);
  localStorage.setItem("orderHistory", JSON.stringify(orderHistory));

  // Show Receipt
  document.getElementById("receipt-ref").innerText = ref;
  document.getElementById("receipt-user").innerText = currentUser.name;
  document.getElementById("track-addr-display").innerText = addr;
  document.getElementById("receipt-total").innerText = totalStr;
  document.getElementById("receipt-items").innerHTML = cart
    .map(
      (i) =>
        `<p style="display:flex; justify-content:space-between; font-size:0.8rem;"><span>${
          i.name
        }</span> <span>₦${i.price.toLocaleString()}</span></p>`
    )
    .join("");

  cart = [];
  document.getElementById("cart-badge").innerText = "0";
  showPage("tracking-page");
}

function renderHistory() {
  const container = document.getElementById("order-history-list");
  container.innerHTML =
    orderHistory.length === 0
      ? "<p style='font-size:0.8rem; color:#666;'>No orders yet.</p>"
      : orderHistory
          .map(
            (o) => `
          <div class="history-item">
              <div style="display:flex; justify-content:space-between; font-size:0.75rem;"><strong>${o.ref}</strong> <span>${o.date}</span></div>
              <div style="color:var(--accent); font-size:0.85rem; margin-top:5px;">Total Paid: ₦${o.total}</div>
          </div>`
          )
          .join("");
}

function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}
window.onload = () => showPage("home-page");
