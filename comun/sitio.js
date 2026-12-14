// Fondo de brasas y entradas al bajar. Se carga en todas las páginas del sitio.
document.documentElement.classList.add("js");
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

const lienzo = document.querySelector(".fondo canvas");
if (lienzo && !quieto) {
  const ctx = lienzo.getContext("2d");
  let w = 0, h = 0, brasas = [];
  const nueva = (inicio) => ({
    x: Math.random() * w, y: inicio ? Math.random() * h : h + 10,
    r: Math.random() * 2.2 + 0.6, v: Math.random() * 0.6 + 0.25,
    deriva: Math.random() * 0.6 - 0.3, fase: Math.random() * Math.PI * 2, vida: Math.random() * 0.5 + 0.5,
  });
  function medir() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = innerWidth; h = innerHeight;
    lienzo.width = w * dpr; lienzo.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    brasas = Array.from({ length: Math.round(Math.min(90, (w * h) / 14000)) }, () => nueva(true));
  }
  function cuadro(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const b of brasas) {
      b.y -= b.v;
      b.x += b.deriva + Math.sin(t / 900 + b.fase) * 0.25;
      if (b.y < -10) Object.assign(b, nueva(false));
      const alto = Math.max(0, Math.min(1, b.y / h));
      const brillo = b.vida * (0.25 + alto * 0.75) * (0.7 + Math.sin(t / 300 + b.fase) * 0.3);
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 4);
      g.addColorStop(0, `rgba(255,190,90,${brillo})`);
      g.addColorStop(0.4, `rgba(255,110,20,${brillo * 0.6})`);
      g.addColorStop(1, "rgba(255,80,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(cuadro);
  }
  medir();
  addEventListener("resize", medir);
  requestAnimationFrame(cuadro);
}

// Lo que tiene data-revelar aparece cuando entra en pantalla. También vale para contenido agregado después.
const observador = "IntersectionObserver" in window
  ? new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) { e.target.classList.add("visto"); observador.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 })
  : null;
export function revelar(raiz = document) {
  raiz.querySelectorAll("[data-revelar]:not(.visto)").forEach((el) => (observador ? observador.observe(el) : el.classList.add("visto")));
}
revelar();
