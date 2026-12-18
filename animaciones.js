// Los bloques aparecen al bajar y se desvanecen al volver a subir.
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

const bloques = document.querySelectorAll(
  ".start h2, .start__intro, .tile, .start__character, .safe h2, .safe .wrap > p, .topic, " +
  ".listen__art, .listen h2, .listen__text > p, .steps li, .guide__top .wrap > *, .quote, " +
  ".section h2, .section__sub, .card, .merch__text, .help > *, " +
  ".duo > *, .value, .talk, .note, .faq details, .guide-card"
);

if ("IntersectionObserver" in window) {
  const observador = new IntersectionObserver((entradas) => {
    let turno = 0;
    entradas.forEach(({ target, isIntersecting, boundingClientRect, rootBounds }) => {
      // Solo se oculta lo que queda por debajo; lo que ya pasaste se queda visible.
      const debajo = !isIntersecting && boundingClientRect.top > (rootBounds ? rootBounds.top : 0);
      const retraso = debajo ? 0 : Math.min(turno++ * 60, 300);
      target.style.setProperty("--retraso", `${retraso}ms`);
      target.classList.toggle("oculto", debajo);
    });
  }, { rootMargin: "0px 0px -10% 0px" });

  bloques.forEach((bloque) => {
    bloque.classList.add("revelar", "oculto");
    observador.observe(bloque);
  });
}

document.querySelectorAll("[data-add]").forEach((boton) => {
  boton.addEventListener("click", () => {
    if (sinMovimiento) return;
    document.querySelector(".cart b").animate(
      [{ scale: 1 }, { scale: 1.35 }, { scale: 1 }],
      { duration: 250, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
  });
});
