'use strict';
(() => {
  const nav = document.querySelector('.notebook-nav');
  if (!nav) return;
  const menus = Array.from(nav.querySelectorAll('details'));
  const current = location.pathname.split('/').pop() || 'index.html';
  for (const a of nav.querySelectorAll('a[href]')) {
    if (a.getAttribute('href') === current) a.setAttribute('aria-current', 'page');
  }
  document.addEventListener('pointerdown', event => {
    for (const menu of menus) if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = menus.find(item => item.open);
    if (!menu) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
})();
