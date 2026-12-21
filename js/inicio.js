const grande = document.querySelector('.presentacion > .isotipo');
if (grande) {
  let visto = false;
  try { visto = sessionStorage.getItem('cursor'); sessionStorage.setItem('cursor', '1'); } catch {}
  const pieza = getComputedStyle(grande).display === 'none' || getComputedStyle(grande).visibility === 'hidden' ? document.querySelector('.marca .isotipo') : grande;
  const entrar = () => pieza.classList.add('entra');
  if (!visto) document.documentElement.classList.contains('cargando') ? addEventListener('precarga-fin', entrar, { once: true }) : entrar();
}
