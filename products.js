const products = [
  { id:1, name:"Prisma Rose", price:4500, img:"images/prisma rose.jpg"},
  { id:2, name:"Zara Bloom", price:3200, img:"images/zara bloom.jpg" },
  { id:3, name:"Celine Soft", price:5200, img:"images/celine.jpg" },
  { id:4, name:"Luxe Pink", price:3900, img:"images/lux pink.jpg" },
  { id:5, name:"Soft Brown", price:2800, img:"images/soft brown.jpg" },
  { id:6, name:"Golden Touch", price:6000, img:"images/goldentouch.png" },
  { id:7, name:"Mila Vintage", price:3500, img:"images/ph3.jpg" },
  { id:8, name:"Rosebud Cat-eye", price:4100, img:"images/rosebud cat eye.jpg" },
  { id:9, name:"Pearl Clear", price:4500, img:"images/pearl clear.jpg" },
  { id:10, name:"Sunny Amber", price:3000, img:"images/sunny amber.jpg" },
  { id:11, name:"Velvet Oval", price:3700, img:"images/ph2.jpg" },
  { id:12, name:"Candy Pink", price:2900, img:"images/candy pink.jpg" },
  { id:13, name:"Blush Square", price:3300, img:"images/bluch square.jpg" },
  { id:14, name:"Aurora Slim", price:4800, img:"images/ph1.jpg" },
  { id:15, name:"Coral Breeze", price:2600, img:"images/ph4.png" },
  { id:16, name:"Satin Edge", price:5500, img:"images/satin edge.jpg" },
  { id:17, name:"Pink Horizon", price:4200, img:"images/pink horizon.png" }
];

/* DOM select */
const grid = document.querySelector(".grid");
const template = document.getElementById("product-template");
const cartBtn = document.getElementById("cartBtn");
const cartCountEl = document.getElementById("cartCount");
const cartModal = document.getElementById("cartModal");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const closeCartBtn = document.getElementById("closeCart");
const clearCartBtn = document.getElementById("clearCart");
const checkoutBtn = document.getElementById("checkoutBtn");

/* CART in localStorage */
const CART_KEY = "houda_cart_v3";
function loadCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch(e){ return {}; } }
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); }

/* render products */
function renderProducts(){
  grid.innerHTML = "";
  products.forEach(p => {
    const node = template.content.cloneNode(true);
    const card = node.querySelector(".card");
    const img = node.querySelector(".card-img");
    const title = node.querySelector(".card-title");
    const price = node.querySelector(".price");
    const addBtn = node.querySelector(".addBtn");
    const viewBtn = node.querySelector(".viewBtn");

    img.src = p.img;
    img.alt = p.name;
    title.textContent = p.name;
    price.textContent = p.price.toLocaleString("fr-FR") + " DA";

    addBtn.addEventListener("click", () => {
      addToCart(p.id);
      animateCartBtn();
      // micro feedback on button
      addBtn.textContent = "Ajouté ✓";
      setTimeout(()=> addBtn.textContent = "Ajouter", 900);
    });

    viewBtn.addEventListener("click", () => {
      // simple modal-less view (could be upgraded)
      window.alert(`${p.name}\nPrix : ${p.price.toLocaleString("fr-FR")} DA`);
    });

    grid.appendChild(node);
  });
}

/* add item */
function addToCart(productId){
  const cart = loadCart();
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart(cart);
}

/* update cart count */
function updateCartCount(){
  const cart = loadCart();
  const total = Object.values(cart).reduce((s,n)=> s + n, 0);
  cartCountEl.textContent = total;
}

/* animate cart button */
function animateCartBtn(){
  cartBtn.classList.remove("bump");
  // trigger reflow
  void cartBtn.offsetWidth;
  cartBtn.classList.add("bump");
}

/* show cart modal */
function openCart(){
  renderCartItems();
  cartModal.classList.add("show");
  cartModal.setAttribute("aria-hidden", "false");
}

/* close cart */
function closeCart(){
  cartModal.classList.remove("show");
  cartModal.setAttribute("aria-hidden", "true");
}

/* render cart items */
function renderCartItems(){
  const cart = loadCart();
  cartItemsEl.innerHTML = "";
  let total = 0;
  if(Object.keys(cart).length === 0){
    cartItemsEl.innerHTML = `<div class="empty" style="padding:18px;text-align:center;color:var(--muted)">Ton panier est vide</div>`;
  } else {
    for(const [id, qty] of Object.entries(cart)){
      const pid = Number(id);
      const p = products.find(x => x.id === pid);
      if(!p) continue;
      const item = document.createElement("div");
      item.className = "cart-item";
      item.innerHTML = `
        <img src="${p.img}" alt="${p.name}">
        <div class="item-info">
          <div class="item-title">${p.name}</div>
          <div class="item-qty">
            <button class="qty-btn dec" data-id="${p.id}">−</button>
            <div class="qty-count">${qty}</div>
            <button class="qty-btn inc" data-id="${p.id}">+</button>
            <div style="margin-left:8px;color:var(--muted)">${(p.price*qty).toLocaleString("fr-FR")} DA</div>
          </div>
        </div>
        <div>
          <button class="qty-btn remove" data-id="${p.id}">Suppr</button>
        </div>
      `;
      cartItemsEl.appendChild(item);
      total += p.price * qty;
    }
  }
  cartTotalEl.textContent = total.toLocaleString("fr-FR") + " DA";

  // attach listeners for qty buttons
  cartItemsEl.querySelectorAll(".inc").forEach(btn => {
    btn.addEventListener("click", ()=> {
      const id = btn.dataset.id;
      const cart = loadCart();
      cart[id] = (cart[id] || 0) + 1;
      saveCart(cart);
      renderCartItems();
    });
  });
  cartItemsEl.querySelectorAll(".dec").forEach(btn => {
    btn.addEventListener("click", ()=> {
      const id = btn.dataset.id;
      const cart = loadCart();
      if(!cart[id]) return;
      cart[id] = cart[id] - 1;
      if(cart[id] <= 0) delete cart[id];
      saveCart(cart);
      renderCartItems();
    });
  });
  cartItemsEl.querySelectorAll(".remove").forEach(btn => {
    btn.addEventListener("click", ()=> {
      const id = btn.dataset.id;
      const cart = loadCart();
      if(cart[id]) delete cart[id];
      saveCart(cart);
      renderCartItems();
    });
  });
}

/* clear and checkout */
clearCartBtn.addEventListener("click", ()=> {
  if(confirm("Vider le panier ?")) {
    saveCart({});
    renderCartItems();
  }
});
checkoutBtn.addEventListener("click", ()=> {
  const cart = loadCart();
  if(Object.keys(cart).length === 0){ alert("Ton panier est vide."); return; }
  // placeholder for checkout flow
  alert("Merci ! Fonction commande non-implémentée dans la démo.");
});

/* events */
cartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
// close clicking outside panel
cartModal.addEventListener("click", (e) => {
  if(e.target === cartModal) closeCart();
});

/* init */
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  updateCartCount();
});

  
  
