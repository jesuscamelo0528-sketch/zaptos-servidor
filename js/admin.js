/*
  Panel de administrador — agregar, editar y eliminar productos.
  Solo funciona si la sesión activa tiene role "admin" (lo verifica
  el servidor en cada petición, no solo aquí).
*/
(function(){
  "use strict";

  const CURRENCY_LOCALE = "es-CO";
  const formatPrice = (n) =>
    new Intl.NumberFormat(CURRENCY_LOCALE, { style:"currency", currency:"COP", maximumFractionDigits:0 }).format(n);

  const blocked = document.getElementById("adminBlocked");
  const content = document.getElementById("adminContent");
  const whoami = document.getElementById("adminWhoami");
  const feedbackEl = document.getElementById("adminFeedback");
  const productList = document.getElementById("productList");
  const createForm = document.getElementById("createForm");
  const rowTemplate = document.getElementById("productRowTemplate");

  function showFeedback(msg, isError){
    feedbackEl.textContent = msg;
    feedbackEl.hidden = false;
    feedbackEl.classList.toggle("is-error", !!isError);
    if(!isError){
      setTimeout(()=>{ feedbackEl.hidden = true; }, 3500);
    }
  }

  async function uploadImageIfAny(fileInput){
    const file = fileInput.files[0];
    if(!file) return null;
    const fd = new FormData();
    fd.append("image", file);
    const res = await fetch("/api/products/upload", { method:"POST", body: fd });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || "No se pudo subir la imagen.");
    return data.path;
  }

  async function loadProducts(){
    const res = await fetch("/api/products");
    const data = await res.json();
    renderList(data.products || []);
  }

  function renderList(products){
    productList.innerHTML = "";
    if(products.length === 0){
      productList.innerHTML = "<p>Todavía no hay productos.</p>";
      return;
    }
    products.forEach(p => productList.appendChild(buildRow(p)));
  }

  function buildRow(p){
    const node = rowTemplate.content.cloneNode(true);
    const row = node.querySelector(".admin-row");
    const img = node.querySelector(".admin-row__img");
    const form = node.querySelector(".admin-row__form");
    const deleteBtn = node.querySelector(".admin-row__delete");

    row.dataset.id = p.id;
    img.src = p.img || "assets/logo-mark.png";
    img.alt = p.name;

    form.elements.name.value = p.name;
    form.elements.category.value = p.category;
    form.elements.price.value = p.price;
    form.elements.desc.value = p.desc || "";

    form.addEventListener("submit", async (e)=>{
      e.preventDefault();
      const submitBtn = form.querySelector("button[type=submit]");
      submitBtn.disabled = true;
      try{
        let imgPath;
        try{
          imgPath = await uploadImageIfAny(form.elements.image);
        }catch(err){
          showFeedback(err.message, true);
          submitBtn.disabled = false;
          return;
        }

        const body = {
          name: form.elements.name.value,
          category: form.elements.category.value,
          price: form.elements.price.value,
          desc: form.elements.desc.value,
        };
        if(imgPath) body.img = imgPath;

        const res = await fetch(`/api/products/${p.id}`, {
          method:"PUT",
          headers:{ "Content-Type":"application/json" },
          body: JSON.stringify(body)
        });
        const data = await res.json();
        if(!res.ok){ showFeedback(data.error || "No se pudo guardar.", true); return; }

        showFeedback(`«${data.product.name}» se actualizó.`);
        if(imgPath) img.src = imgPath;
      }finally{
        submitBtn.disabled = false;
      }
    });

    deleteBtn.addEventListener("click", async ()=>{
      const sure = confirm(`¿Eliminar "${p.name}" de la tienda? Esta acción no se puede deshacer.`);
      if(!sure) return;
      const res = await fetch(`/api/products/${p.id}`, { method:"DELETE" });
      const data = await res.json();
      if(!res.ok){ showFeedback(data.error || "No se pudo eliminar.", true); return; }
      row.remove();
      showFeedback(`«${p.name}» se eliminó.`);
    });

    return node;
  }

  createForm.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const submitBtn = createForm.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    try{
      let imgPath = null;
      try{
        imgPath = await uploadImageIfAny(createForm.elements.image);
      }catch(err){
        showFeedback(err.message, true);
        return;
      }

      const body = {
        name: createForm.elements.name.value,
        category: createForm.elements.category.value,
        price: createForm.elements.price.value,
        desc: createForm.elements.desc.value,
        img: imgPath || "",
      };

      const res = await fetch("/api/products", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if(!res.ok){ showFeedback(data.error || "No se pudo crear el producto.", true); return; }

      createForm.reset();
      showFeedback(`«${data.product.name}» se agregó a la tienda.`);
      productList.prepend(buildRow(data.product));
    }finally{
      submitBtn.disabled = false;
    }
  });

  document.getElementById("adminLogout").addEventListener("click", async ()=>{
    await fetch("/api/auth/logout", { method:"POST" });
    window.location.href = "index.html";
  });

  // ---- Comprobar sesión / permisos al cargar ----
  (async function init(){
    try{
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if(!data.user || data.user.role !== "admin"){
        blocked.hidden = false;
        return;
      }
      whoami.textContent = "Hola, " + data.user.nombre;
      content.hidden = false;
      loadProducts();
    }catch(err){
      blocked.hidden = false;
    }
  })();

})();
