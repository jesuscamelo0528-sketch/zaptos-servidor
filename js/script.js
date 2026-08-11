/*
  Margarita Guevara — lógica del sitio.
  Los productos ahora vienen del servidor (/api/products), igual que
  el registro e inicio de sesión (/api/auth/...). El carrito y el
  checkout por WhatsApp siguen funcionando igual que antes.
*/
(function(){
  "use strict";

  // ---- Configuración que sí vas a querer cambiar ----
  const WHATSAPP_NUMBER = "573000000000"; // reemplaza por el número real, formato 57XXXXXXXXXX
  const CURRENCY_LOCALE = "es-CO";

  const formatPrice = (n) =>
    new Intl.NumberFormat(CURRENCY_LOCALE, { style:"currency", currency:"COP", maximumFractionDigits:0 }).format(n);

  // ---- Estado ----
  let cart = {}; // { productId: qty }
  let PRODUCTS = [];

  // ---- Render del catálogo ----
  const grid = document.getElementById("productGrid");

  function cardTemplate(p){
    const bg = p.img ? "" : `style="background:linear-gradient(155deg, #E6D5BE, #A9856A);"`;
    const photo = p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy">` : "";
    return `
      <article class="card" data-category="${p.category}">
        <div class="card__photo" ${bg}>
          ${photo}
          <svg class="card__glyph" viewBox="0 0 200 180"><use href="#mg-diamond"></use></svg>
          <div class="card__shelf">${p.category}</div>
        </div>
        <h3 class="card__name">${p.name}</h3>
        <p class="card__desc">${p.desc}</p>
        <div class="card__row">
          <span class="card__price">${formatPrice(p.price)}</span>
          <button class="card__add" data-id="${p.id}">Agregar</button>
        </div>
      </article>
    `;
  }

  function renderGrid(filter){
    const items = filter && filter !== "todos"
      ? PRODUCTS.filter(p => p.category === filter)
      : PRODUCTS;
    grid.innerHTML = items.map(cardTemplate).join("");
  }

  async function loadProducts(){
    try{
      const res = await fetch("/api/products");
      const data = await res.json();
      PRODUCTS = data.products || [];
    }catch(err){
      PRODUCTS = [];
      grid.innerHTML = `<p class="cart-empty">No se pudo cargar el catálogo. Intenta recargar la página.</p>`;
      return;
    }
    renderGrid("todos");
  }

  // ---- Filtros ----
  document.querySelectorAll(".filter").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      document.querySelectorAll(".filter").forEach(b=>{
        b.classList.remove("is-active");
        b.setAttribute("aria-selected","false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected","true");
      renderGrid(btn.dataset.filter);
    });
  });

  // ---- Agregar al carrito (delegado, porque el grid se re-renderiza) ----
  grid.addEventListener("click", (e)=>{
    const btn = e.target.closest(".card__add");
    if(!btn) return;
    const id = btn.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    btn.classList.add("is-added");
    btn.textContent = "Agregado ✓";
    setTimeout(()=>{
      btn.classList.remove("is-added");
      btn.textContent = "Agregar";
    }, 900);
    renderCart();
    openCart();
  });

  // ---- Carrito: drawer ----
  const overlay = document.getElementById("overlay");
  const drawer = document.getElementById("cartDrawer");
  const cartItemsEl = document.getElementById("cartItems");
  const cartEmptyEl = document.getElementById("cartEmpty");
  const cartTotalEl = document.getElementById("cartTotal");
  const cartCountEl = document.getElementById("cartCount");
  const checkoutBtn = document.getElementById("checkoutBtn");

  function openCart(){
    drawer.classList.add("is-open");
    overlay.classList.add("is-open");
    drawer.setAttribute("aria-hidden","false");
  }
  function closeCart(){
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-open");
    drawer.setAttribute("aria-hidden","true");
  }
  document.getElementById("cartOpen").addEventListener("click", openCart);
  document.getElementById("cartClose").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e)=>{
    if(e.key === "Escape"){ closeCart(); closeAccount(); }
  });

  function cartItemTemplate(p, qty){
    const swatchStyle = p.img
      ? `background-image:url('${p.img}'); background-size:cover; background-position:center;`
      : `background:linear-gradient(155deg, #E6D5BE, #A9856A);`;
    return `
      <div class="cart-item" data-id="${p.id}">
        <div class="cart-item__swatch" style="${swatchStyle}"></div>
        <div class="cart-item__info">
          <h4>${p.name}</h4>
          <div class="cart-item__meta">
            <div class="cart-item__qty">
              <button data-action="dec" aria-label="Restar uno">−</button>
              <span>${qty}</span>
              <button data-action="inc" aria-label="Sumar uno">+</button>
            </div>
            <span>${formatPrice(p.price * qty)}</span>
          </div>
          <button class="cart-item__remove" data-action="remove">Quitar</button>
        </div>
      </div>
    `;
  }

  function renderCart(){
    const ids = Object.keys(cart).filter(id => cart[id] > 0);
    cartCountEl.textContent = ids.reduce((sum,id)=> sum + cart[id], 0);

    if(ids.length === 0){
      cartItemsEl.innerHTML = "";
      cartItemsEl.appendChild(cartEmptyEl);
      cartTotalEl.textContent = formatPrice(0);
      checkoutBtn.setAttribute("aria-disabled","true");
      return;
    }

    let total = 0;
    cartItemsEl.innerHTML = ids.map(id=>{
      const p = PRODUCTS.find(x=>x.id===id);
      if(!p) return "";
      total += p.price * cart[id];
      return cartItemTemplate(p, cart[id]);
    }).join("");
    cartTotalEl.textContent = formatPrice(total);
    checkoutBtn.removeAttribute("aria-disabled");
    updateCheckoutLink(ids, total);
  }

  cartItemsEl.addEventListener("click", (e)=>{
    const btn = e.target.closest("button[data-action]");
    if(!btn) return;
    const id = btn.closest(".cart-item").dataset.id;
    const action = btn.dataset.action;
    if(action === "inc") cart[id] += 1;
    if(action === "dec") cart[id] = Math.max(0, cart[id] - 1);
    if(action === "remove") cart[id] = 0;
    renderCart();
  });

  // ---- Checkout por WhatsApp ----
  function updateCheckoutLink(ids, total){
    const lines = ids.map(id=>{
      const p = PRODUCTS.find(x=>x.id===id);
      if(!p) return "";
      return `• ${p.name} x${cart[id]} — ${formatPrice(p.price * cart[id])}`;
    });
    const msg = [
      "Hola, quiero hacer este pedido en Margarita Guevara:",
      "",
      ...lines,
      "",
      `Total: ${formatPrice(total)}`
    ].join("\n");
    checkoutBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  // ---- Enlaces generales de WhatsApp (medida + footer) ----
  const generalMsg = encodeURIComponent("Hola, quiero información sobre un par a mi medida en Margarita Guevara.");
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${generalMsg}`;
  document.getElementById("bespokeLink").href = waLink;
  document.getElementById("footerWhats").href = waLink;

  // ---- Menú móvil ----
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  menuToggle.addEventListener("click", ()=>{
    const isOpen = mainNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  mainNav.querySelectorAll("a").forEach(a=>{
    a.addEventListener("click", ()=> {
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded","false");
    });
  });

  // ---- Año en footer ----
  document.getElementById("year").textContent = new Date().getFullYear();

  // ============================================
  // Cuenta: modal de inicio de sesión / registro
  // ============================================
  const accountOverlay = document.getElementById("accountOverlay");
  const accountModal = document.getElementById("accountModal");
  const accountOpenBtn = document.getElementById("accountOpen");
  const accountCloseBtn = document.getElementById("accountClose");
  const logoutBtn = document.getElementById("logoutBtn");
  const adminLink = document.getElementById("adminLink");
  const accountError = document.getElementById("accountError");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const tabs = document.querySelectorAll(".account-tab");

  function openAccount(){
    accountModal.classList.add("is-open");
    accountOverlay.classList.add("is-open");
    accountModal.setAttribute("aria-hidden","false");
    accountError.hidden = true;
  }
  function closeAccount(){
    accountModal.classList.remove("is-open");
    accountOverlay.classList.remove("is-open");
    accountModal.setAttribute("aria-hidden","true");
  }
  accountOpenBtn.addEventListener("click", openAccount);
  accountCloseBtn.addEventListener("click", closeAccount);
  accountOverlay.addEventListener("click", ()=>{ closeCart(); closeAccount(); });

  tabs.forEach(tab=>{
    tab.addEventListener("click", ()=>{
      tabs.forEach(t=>t.classList.remove("is-active"));
      tab.classList.add("is-active");
      const which = tab.dataset.tab;
      loginForm.hidden = which !== "login";
      registerForm.hidden = which !== "register";
      accountError.hidden = true;
    });
  });

  function showAccountError(msg){
    accountError.textContent = msg;
    accountError.hidden = false;
  }

  function applySession(user){
    if(user){
      accountOpenBtn.hidden = true;
      logoutBtn.hidden = false;
      adminLink.hidden = user.role !== "admin";
    } else {
      accountOpenBtn.hidden = false;
      logoutBtn.hidden = true;
      adminLink.hidden = true;
    }
  }

  async function checkSession(){
    try{
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      applySession(data.user);
    }catch(err){
      applySession(null);
    }
  }

  loginForm.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const fd = new FormData(loginForm);
    try{
      const res = await fetch("/api/auth/login", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") })
      });
      const data = await res.json();
      if(!res.ok){ showAccountError(data.error || "No se pudo iniciar sesión."); return; }
      applySession(data.user);
      closeAccount();
      loginForm.reset();
    }catch(err){
      showAccountError("Error de conexión con el servidor.");
    }
  });

  registerForm.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const fd = new FormData(registerForm);
    try{
      const res = await fetch("/api/auth/register", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          nombre: fd.get("nombre"),
          email: fd.get("email"),
          password: fd.get("password"),
          codigoAdmin: fd.get("codigoAdmin")
        })
      });
      const data = await res.json();
      if(!res.ok){ showAccountError(data.error || "No se pudo crear la cuenta."); return; }
      applySession(data.user);
      closeAccount();
      registerForm.reset();
    }catch(err){
      showAccountError("Error de conexión con el servidor.");
    }
  });

  logoutBtn.addEventListener("click", async ()=>{
    try{ await fetch("/api/auth/logout", { method:"POST" }); }catch(err){}
    applySession(null);
  });

  // ---- Arranque ----
  loadProducts();
  renderCart();
  checkSession();

})();
