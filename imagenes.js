// Busca cada imagen en la carpeta img/ por su nombre (data-img).
// Si existe, la muestra; si no, se queda el recuadro con el nombre.
const EXTENSIONES = ["png", "jpg", "jpeg", "webp", "svg"];

document.querySelectorAll("[data-img]").forEach((hueco) => {
  const probar = (i) => {
    if (i >= EXTENSIONES.length) return;
    const img = new Image();
    img.alt = hueco.dataset.alt || "";
    img.onload = () => {
      hueco.appendChild(img);
      hueco.classList.add("cargada");
    };
    img.onerror = () => probar(i + 1);
    img.src = `img/${hueco.dataset.img}.${EXTENSIONES[i]}`;
  };
  probar(0);
});

// Contador del carrito (solo visual, no guarda ni cobra nada).
const contador = document.querySelector(".cart b");
document.querySelectorAll("[data-add]").forEach((boton) => {
  boton.addEventListener("click", () => {
    contador.textContent = Number(contador.textContent) + 1;
  });
});
