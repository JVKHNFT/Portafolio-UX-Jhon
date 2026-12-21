(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const ingles = document.documentElement.lang === 'en';
  const tramo = (a, b, v) => Math.min(1, Math.max(0, (v - a) / (b - a)));

  const bandas = [...document.querySelectorAll('.sis-bandas > div')];
  const reparto = document.querySelector('.sis-bandas');
  const declaracion = document.querySelector('.sis-declaracion');
  let palabras = [];

  if (declaracion) {
    const texto = declaracion.textContent.trim().split(/\s+/);
    declaracion.textContent = '';
    texto.forEach((t, i) => {
      const s = document.createElement('span');
      s.className = 'palabra'; s.textContent = t;
      declaracion.append(s, i < texto.length - 1 ? ' ' : '');
    });
    palabras = [...declaracion.querySelectorAll('.palabra')];
  }

  let pedido = 0;
  function pintar() {
    pedido = 0;
    const vivo = !quieto.matches, alto = innerHeight;
    if (reparto) {
      const r = reparto.getBoundingClientRect(), p = vivo ? tramo(alto, alto * .25, r.top) : 1;
      const pesos = [33 + 47 * p, 33 - 18 * p, 33 - 28 * p];
      bandas.forEach((b, i) => b.style.setProperty('--peso', pesos[i].toFixed(2)));
    }
    if (palabras.length) {
      const r = declaracion.getBoundingClientRect(), p = vivo ? tramo(alto * .85, alto * .35 - r.height * .5, r.top) : 1;
      const hasta = Math.round(p * palabras.length);
      palabras.forEach((w, i) => { w.style.color = i < hasta ? 'var(--tinta)' : 'var(--control)'; });
    }
  }
  const pedir = () => { pedido ||= requestAnimationFrame(pintar); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  quieto.addEventListener('change', pedir);
  pintar();

  const formato = new Intl.NumberFormat(ingles ? 'en-GB' : 'es-ES', { maximumFractionDigits: 1 });
  const cifras = [...document.querySelectorAll('[data-cifra]')];
  if (cifras.length && 'IntersectionObserver' in window) {
    const contar = el => {
      const fin = parseFloat(el.dataset.cifra), sufijo = el.dataset.sufijo || '', decimales = fin % 1 ? 1 : 0;
      if (quieto.matches) return;
      const inicio = performance.now(), dura = 1400;
      const paso = t => {
        const p = Math.min(1, (t - inicio) / dura), v = fin * (1 - Math.pow(1 - p, 3));
        el.textContent = formato.format(Number(v.toFixed(decimales))) + sufijo;
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };
    const mirador = new IntersectionObserver(entradas => entradas.forEach(e => {
      if (!e.isIntersecting) return;
      mirador.unobserve(e.target); contar(e.target);
    }), { threshold: .6 });
    cifras.forEach(c => mirador.observe(c));
  }

  const cinta = document.querySelector('.sis-cinta'), boton = cinta && cinta.querySelector('.parar');
  if (cinta && boton) {
    const etiqueta = parada => ingles ? (parada ? 'Resume the carousel' : 'Pause the carousel') : (parada ? 'Reanudar el carrusel' : 'Parar el carrusel');
    const montar = () => { cinta.classList.toggle('corre', !quieto.matches); boton.hidden = quieto.matches; };
    boton.addEventListener('click', () => {
      const parada = !cinta.classList.contains('parada');
      cinta.classList.toggle('parada', parada);
      boton.classList.toggle('parada', parada);
      boton.setAttribute('aria-label', etiqueta(parada));
    });
    quieto.addEventListener('change', montar);
    montar();
  }
})();
