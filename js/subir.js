(() => {
  const subir = document.querySelector('.subir'), pase = document.querySelector('.pase');
  if (!subir) return;
  let pedido = 0;
  function mirar() {
    pedido = 0;
    subir.classList.toggle('visible', scrollY > (document.documentElement.scrollHeight - innerHeight) / 2);
    const r = pase && pase.getBoundingClientRect();
    subir.classList.toggle('sobre-indice', !!r && pase.classList.contains('viva') && r.top < innerHeight - 80 && r.bottom > innerHeight - 80);
  }
  const pedir = () => { pedido = pedido || requestAnimationFrame(mirar); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  mirar();
})();
