const PRODUCTS = [
  {id:"p1",name:"Studio Wireless Headphones",category:"Electronics",price:4299,tag:"BESTSELLER",seller:"Northline Studio",description:"Settle into your favourite sounds with comfortable everyday headphones, a clean silhouette and a sound profile made for daily listening.",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85"},
  {id:"p2",name:"Everyday Carry Sneakers",category:"Fashion",price:2899,tag:"POPULAR",seller:"Form & Field",description:"A versatile pair designed to move easily between casual days and weekend plans. A simple staple for your everyday rotation.",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85"},
  {id:"p3",name:"Minimal Ceramic Table Lamp",category:"Home",price:2199,tag:"NEW",seller:"Casa Objects",description:"Soft light meets a sculptural shape. This minimal table lamp brings a warm, considered touch to desks, bedside tables and reading corners.",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85"},
  {id:"p4",name:"Daily Care Essentials Set",category:"Beauty",price:1499,tag:"SMART PICK",seller:"Kindred Care",description:"A simple everyday care set with thoughtfully selected essentials. An easy addition to your daily routine or a useful gift.",image:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85"},
  {id:"p5",name:"Trail Ready Sports Bottle",category:"Sports",price:899,tag:"POPULAR",seller:"Move Supply",description:"A practical reusable bottle for workouts, walks and busy days. Easy to carry and ready to go wherever the day takes you.",image:"https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85"},
  {id:"p6",name:"The Art of Better Thinking",category:"Books",price:599,tag:"EDITOR'S PICK",seller:"Papertrail Books",description:"A thoughtful read for curious minds. Explore practical ideas, fresh perspectives and small ways to bring more intention to everyday life.",image:"https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85"},
  {id:"p7",name:"Everyday Analog Watch",category:"Fashion",price:3499,tag:"TIMELESS",seller:"Minute Works",description:"A clean everyday watch with a balanced profile that works with casual and smart looks alike.",image:"https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=85"},
  {id:"p8",name:"Compact Bluetooth Speaker",category:"Electronics",price:1899,tag:"GOOD FIND",seller:"Northline Studio",description:"Bring a little sound to your space with a compact speaker made for desks, rooms and relaxed get-togethers.",image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85"}
];

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const formatPrice = value => "₹" + Number(value).toLocaleString("en-IN");
const safeParse = (value, fallback) => { try { return JSON.parse(value) ?? fallback; } catch { return fallback; } };

let userProducts = safeParse(localStorage.getItem("smartcart_products"), []);
let cart = safeParse(localStorage.getItem("smartcart_cart"), []);
let favorites = safeParse(localStorage.getItem("smartcart_favorites"), []);
let activeFilter = "All";
let toastTimer;

const allProducts = () => [...PRODUCTS, ...userProducts];
const saveCart = () => localStorage.setItem("smartcart_cart", JSON.stringify(cart));
const saveProducts = () => localStorage.setItem("smartcart_products", JSON.stringify(userProducts));
const saveFavorites = () => localStorage.setItem("smartcart_favorites", JSON.stringify(favorites));

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function renderProducts() {
  const query = $("#searchInput").value.trim().toLowerCase();
  let list = allProducts().filter(product => {
    const matchesCategory = activeFilter === "All" || product.category === activeFilter;
    const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const sort = $("#sortSelect").value;
  if (sort === "price-low") list.sort((a,b) => a.price-b.price);
  if (sort === "price-high") list.sort((a,b) => b.price-a.price);
  if (sort === "name") list.sort((a,b) => a.name.localeCompare(b.name));

  $("#productGrid").innerHTML = list.map(product => `
    <article class="product-card">
      <div class="product-image" data-product="${product.id}">
        <img src="${escapeAttribute(product.image)}" alt="${escapeAttribute(product.name)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=80'">
        <span class="product-tag">${escapeHtml(product.tag || "GOOD FIND")}</span>
        <button class="favorite-button ${favorites.includes(product.id) ? "is-favorite" : ""}" data-favorite="${product.id}" aria-label="Add ${escapeAttribute(product.name)} to favourites">${favorites.includes(product.id) ? "♥" : "♡"}</button>
      </div>
      <div class="product-info">
        <div class="product-category">${escapeHtml(product.category)}</div>
        <h3 class="product-title" title="${escapeAttribute(product.name)}">${escapeHtml(product.name)}</h3>
        <div class="product-bottom"><span class="product-price">${formatPrice(product.price)}</span><button class="add-button" data-add="${product.id}">+ Add</button></div>
      </div>
    </article>`).join("");

  $("#emptyState").classList.toggle("hidden", list.length !== 0);
}

function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function escapeAttribute(value="") { return escapeHtml(value); }

function setFilter(filter) {
  activeFilter = filter;
  $$(".filter-chip").forEach(chip => chip.classList.toggle("active", chip.dataset.filter === filter));
  renderProducts();
  $("#shop").scrollIntoView({behavior:"smooth", block:"start"});
}

function addToCart(id) {
  const product = allProducts().find(item => item.id === id);
  if (!product) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({id, quantity:1});
  saveCart();
  renderCart();
  showToast(`${product.name} added to your cart`);
}

function renderCart() {
  const count = cart.reduce((sum,item) => sum + item.quantity, 0);
  $("#cartCount").textContent = count;
  const cartItems = $("#cartItems");
  if (!cart.length) {
    cartItems.innerHTML = `<div class="cart-empty"><span>♧</span><strong>Your cart is waiting.</strong><small>Add a few good finds to get started.</small></div>`;
    $("#cartSubtotal").textContent = formatPrice(0);
    return;
  }
  let subtotal = 0;
  cartItems.innerHTML = cart.map(item => {
    const product = allProducts().find(p => p.id === item.id);
    if (!product) return "";
    subtotal += product.price * item.quantity;
    return `<div class="cart-item">
      <img src="${escapeAttribute(product.image)}" alt="${escapeAttribute(product.name)}">
      <div><h4>${escapeHtml(product.name)}</h4><small>${formatPrice(product.price)}</small>
        <div class="quantity-controls"><button data-quantity="${item.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-quantity="${item.id}" data-change="1" aria-label="Increase quantity">+</button><button class="remove-item" data-remove="${item.id}">Remove</button></div>
      </div><span class="cart-item-price">${formatPrice(product.price * item.quantity)}</span>
    </div>`;
  }).join("");
  $("#cartSubtotal").textContent = formatPrice(subtotal);
}

function openDrawer() {
  $("#overlay").classList.remove("hidden");
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden","false");
}
function closeDrawer() {
  $("#overlay").classList.add("hidden");
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden","true");
}
function openModal(id) {
  closeDrawer();
  $("#overlay").classList.remove("hidden");
  $(id).classList.remove("hidden");
}
function closeModals() {
  $$(".modal").forEach(modal => modal.classList.add("hidden"));
  if (!$("#cartDrawer").classList.contains("open")) $("#overlay").classList.add("hidden");
}

function openProduct(id) {
  const product = allProducts().find(item => item.id === id);
  if (!product) return;
  $("#productModalContent").innerHTML = `
    <div class="product-detail-layout">
      <img src="${escapeAttribute(product.image)}" alt="${escapeAttribute(product.name)}">
      <div class="product-detail-copy">
        <div class="eyebrow">${escapeHtml(product.category)} · SMARTCART FIND</div>
        <h2>${escapeHtml(product.name)}</h2>
        <div class="detail-price">${formatPrice(product.price)}</div>
        <p class="detail-description">${escapeHtml(product.description)}</p>
        <div class="detail-seller">Listed by <strong>${escapeHtml(product.seller || "SmartCart seller")}</strong></div>
        <button class="primary-button full-button" data-modal-add="${product.id}">Add to cart <span>→</span></button>
      </div>
    </div>`;
  openModal("#productModal");
}

function publishProduct(event) {
  event.preventDefault();
  const name = $("#sellName").value.trim();
  const price = Number($("#sellPrice").value);
  const category = $("#sellCategory").value;
  const description = $("#sellDescription").value.trim();
  const image = $("#sellImage").value.trim() || "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=80";
  if (!name || !Number.isFinite(price) || price <= 0 || !category || !description) return;
  const product = {id:"u"+Date.now(),name,price,category,description,image,tag:"JUST LISTED",seller:"Community seller"};
  userProducts.unshift(product);
  saveProducts();
  $("#sellForm").reset();
  closeModals();
  activeFilter = "All";
  $$(".filter-chip").forEach(chip => chip.classList.toggle("active", chip.dataset.filter === "All"));
  renderProducts();
  showToast("Your product is now listed!");
  $("#shop").scrollIntoView({behavior:"smooth"});
}

$("#productGrid").addEventListener("click", event => {
  const favoriteButton = event.target.closest("[data-favorite]");
  const addButton = event.target.closest("[data-add]");
  const image = event.target.closest("[data-product]");
  if (favoriteButton) {
    const id = favoriteButton.dataset.favorite;
    favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites,id];
    saveFavorites(); renderProducts();
    showToast(favorites.includes(id) ? "Saved to favourites" : "Removed from favourites");
  } else if (addButton) addToCart(addButton.dataset.add);
  else if (image) openProduct(image.dataset.product);
});

$("#categoryGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (button) setFilter(button.dataset.category);
});
$("#filterRow").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (button) setFilter(button.dataset.filter);
});
$("#searchInput").addEventListener("input", renderProducts);
$("#sortSelect").addEventListener("change", renderProducts);
$("#clearFilters").addEventListener("click", () => {
  $("#searchInput").value = ""; $("#sortSelect").value = "featured"; setFilter("All");
});
$("#openCart").addEventListener("click", openDrawer);
$("#closeCart").addEventListener("click", closeDrawer);
$("#continueShopping").addEventListener("click", closeDrawer);
$("#overlay").addEventListener("click", () => { closeDrawer(); closeModals(); });
$("#cartItems").addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) {
    const item = cart.find(row => row.id === quantityButton.dataset.quantity);
    if (item) {
      item.quantity += Number(quantityButton.dataset.change);
      if (item.quantity <= 0) cart = cart.filter(row => row.id !== item.id);
      saveCart(); renderCart();
    }
  }
  if (removeButton) {
    cart = cart.filter(row => row.id !== removeButton.dataset.remove);
    saveCart(); renderCart(); showToast("Item removed from cart");
  }
});
$("#productModalContent").addEventListener("click", event => {
  const button = event.target.closest("[data-modal-add]");
  if (button) { closeModals(); addToCart(button.dataset.modalAdd); }
});
$("#openSellModal").addEventListener("click", () => openModal("#sellModal"));
$("#sellForm").addEventListener("submit", publishProduct);
$("#accountButton").addEventListener("click", () => openModal("#accountModal"));
$("#accountForm").addEventListener("submit", event => {
  event.preventDefault(); closeModals(); showToast("Demo sign-in complete. No account was created.");
  $("#accountForm").reset();
});
$("#focusSearch").addEventListener("click", () => { $("#shop").scrollIntoView({behavior:"smooth"}); setTimeout(() => $("#searchInput").focus(),450); });
$("#checkoutButton").addEventListener("click", () => {
  if (!cart.length) { showToast("Your cart is empty"); return; }
  showToast("Checkout is a demo — no payment was taken.");
});
$("#newsletterForm").addEventListener("submit", event => {
  event.preventDefault(); showToast("Thanks for joining the SmartCart list!"); $("#newsletterForm").reset();
});
$$("[data-close-modal]").forEach(button => button.addEventListener("click", closeModals));
$("#mobileMenuButton").addEventListener("click", () => $(".main-nav").classList.toggle("show"));
$$(".main-nav a").forEach(link => link.addEventListener("click", () => $(".main-nav").classList.remove("show")));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") { closeDrawer(); closeModals(); }
});

renderProducts();
renderCart();
