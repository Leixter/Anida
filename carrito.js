// Carrito de demostración: guarda los productos en este navegador y no cobra nada.
(() => {
  const CLAVE = "anida-carrito";
  const ENVIO_GRATIS = 45;
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dinero = (v) => "$" + v.toFixed(2);
  const limpiar = (t) => t.replace(/\s+/g, " ").trim();

  let items = [];
  try { items = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { items = []; }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch {} };

  // ----- Estructura del panel -----
  const velo = document.createElement("div");
  velo.className = "carrito-velo";
  const panel = document.createElement("aside");
  panel.className = "carrito";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "Carrito de compras");
  panel.hidden = true;
  panel.innerHTML = `
    <header class="carrito__cabeza">
      <h2>Tu carrito</h2>
      <button type="button" class="carrito__cerrar" aria-label="Cerrar carrito">×</button>
    </header>
    <div class="carrito__cuerpo"></div>
    <footer class="carrito__pie"></footer>`;
  document.body.append(velo, panel);

  const cuerpo = panel.querySelector(".carrito__cuerpo");
  const pie = panel.querySelector(".carrito__pie");
  const cerrar = panel.querySelector(".carrito__cerrar");
  const contador = document.querySelector(".cart b");
  let confirmado = false;
  let ultimoFoco = null;

  const total = () => items.reduce((s, it) => s + it.precio * it.cant, 0);
  const cantidad = () => items.reduce((s, it) => s + it.cant, 0);

  function pintar() {
    const n = cantidad();
    if (contador) { contador.textContent = n; contador.hidden = n === 0; }

    if (confirmado) {
      cuerpo.innerHTML = `<div class="carrito__vacio"><div class="carrito__ok">✓</div>
        <h3>¡Gracias por probar la demo!</h3>
        <p>Este pedido es una simulación: no se realizó ningún cobro ni envío.</p>
        <a class="btn" href="productos.html">Seguir explorando</a></div>`;
      pie.innerHTML = ""; return;
    }
    if (!items.length) {
      cuerpo.innerHTML = `<div class="carrito__vacio"><h3>Tu carrito está vacío</h3>
        <p>Cuando añadas un kit, un cuento o un recordatorio, aparecerá aquí.</p>
        <a class="btn" href="productos.html">Ver productos</a></div>`;
      pie.innerHTML = ""; return;
    }
    cuerpo.innerHTML = items.map((it, i) => `
      <article class="carrito__item">
        <div class="carrito__foto">${it.img ? `<img src="${it.img}" alt="">` : ""}</div>
        <div class="carrito__datos">
          <h3>${it.nombre}</h3>
          <b>${dinero(it.precio)}</b>
          <div class="carrito__cant">
            <button type="button" data-menos="${i}" aria-label="Quitar uno de ${it.nombre}">−</button>
            <span aria-live="polite">${it.cant}</span>
            <button type="button" data-mas="${i}" aria-label="Añadir uno de ${it.nombre}">+</button>
          </div>
        </div>
        <button type="button" class="carrito__quitar" data-quitar="${i}" aria-label="Eliminar ${it.nombre}">Eliminar</button>
      </article>`).join("");

    const sub = total();
    const falta = ENVIO_GRATIS - sub;
    pie.innerHTML = `
      <p class="carrito__envio">${falta > 0 ? `Te faltan <b>${dinero(falta)}</b> para el envío gratis` : "¡Tienes envío gratis!"}</p>
      <div class="carrito__barra"><i style="--p:${Math.min(sub / ENVIO_GRATIS, 1)}"></i></div>
      <div class="carrito__total"><span>Subtotal</span><b>${dinero(sub)}</b></div>
      <button type="button" class="btn carrito__pagar">Finalizar compra</button>
      <small>Demostración: no se realiza ningún cobro.</small>`;
  }

  function abrir() {
    if (!panel.hidden) return;
    ultimoFoco = document.activeElement;
    panel.hidden = false;
    document.documentElement.classList.add("carrito-abierto");
    requestAnimationFrame(() => { panel.classList.add("abierto"); velo.classList.add("abierto"); });
    cerrar.focus({ preventScroll: true });
  }
  function cerrarPanel() {
    if (panel.hidden) return;
    panel.classList.remove("abierto"); velo.classList.remove("abierto");
    document.documentElement.classList.remove("carrito-abierto");
    const fin = () => { panel.hidden = true; confirmado = false; pintar(); };
    sinMovimiento ? fin() : setTimeout(fin, 260);
    if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
  }

  function saltar() {
    if (sinMovimiento || !contador) return;
    contador.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 250, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  }

  function agregar(tarjeta) {
    const etiqueta = tarjeta.querySelector(".card__tag")?.textContent ?? "";
    const titulo = limpiar(tarjeta.querySelector("h3")?.textContent ?? etiqueta);
    const nombre = /^Kit/i.test(etiqueta) ? limpiar(etiqueta) : titulo;
    const precio = parseFloat((tarjeta.querySelector(".card__foot b")?.textContent ?? "0").replace(/[^0-9.]/g, ""));
    const img = tarjeta.querySelector(".img img")?.getAttribute("src") ?? "";
    const existente = items.find((it) => it.nombre === nombre);
    existente ? existente.cant++ : items.push({ nombre, precio, img, cant: 1 });
    confirmado = false; guardar(); pintar(); saltar(); abrir();
  }

  // ----- Eventos -----
  document.querySelectorAll("[data-add]").forEach((b) =>
    b.addEventListener("click", () => agregar(b.closest(".card"))));
  document.querySelector(".cart")?.addEventListener("click", (e) => { e.preventDefault(); abrir(); });
  velo.addEventListener("click", cerrarPanel);
  cerrar.addEventListener("click", cerrarPanel);
  panel.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    if (t.matches("a[href]")) { cerrarPanel(); return; }
    const d = t.dataset;
    if (d.mas !== undefined) items[d.mas].cant++;
    else if (d.menos !== undefined) { items[d.menos].cant--; if (items[d.menos].cant <= 0) items.splice(d.menos, 1); }
    else if (d.quitar !== undefined) items.splice(d.quitar, 1);
    else if (t.classList.contains("carrito__pagar")) { items = []; confirmado = true; }
    else return;
    guardar(); pintar();
  });
  document.addEventListener("keydown", (e) => {
    if (panel.hidden) return;
    if (e.key === "Escape") { cerrarPanel(); return; }
    if (e.key === "Tab") {
      const f = [...panel.querySelectorAll("button, a[href]")].filter((x) => !x.disabled);
      if (!f.length) return;
      const [a, z] = [f[0], f[f.length - 1]];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  window.addEventListener("storage", (e) => {
    if (e.key !== CLAVE) return;
    try { items = JSON.parse(e.newValue) || []; } catch { items = []; }
    pintar();
  });

  pintar();
})();
