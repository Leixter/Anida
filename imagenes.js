// Busca cada imagen en la carpeta img/ por su nombre (data-img).
// Mientras carga muestra un esqueleto; si el archivo no existe, queda un recuadro tranquilo.
const EXTENSIONES = ["png", "jpg", "jpeg", "webp", "svg"];

document.querySelectorAll("[data-img]").forEach((hueco) => {
  const probar = (i) => {
    if (i >= EXTENSIONES.length) {
      hueco.classList.add("vacia");
      return;
    }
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
