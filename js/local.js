if (location.protocol === 'file:') {
  document.querySelectorAll('a[href$="/"]').forEach(a => {
    const href = a.getAttribute('href');
    if (!/^[a-z]+:/i.test(href)) a.setAttribute('href', `${href}index.html`);
  });
}
