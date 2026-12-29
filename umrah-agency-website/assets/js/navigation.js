/* Umrah packages dropdown, phone menu, and the highlight on the current page. */
(() => {
  'use strict';
  const { $, $$ } = UA;
  const menu = $('#umrah-menu');
  const button = $('#umrah-btn');
  const drawer = $('#drawer');

  /* Dropdown: open and closed states */
  const setMenu = (open) => {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', open);
  };
  button.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setMenu(false);
      button.focus();
    }
  });
  ['click', 'focusin'].forEach((type) =>
    document.addEventListener(type, (e) => {
      if (!menu.hidden && !button.parentNode.contains(e.target)) setMenu(false);
    }),
  );

  /* Phone menu */
  $('.burger').addEventListener('click', () => drawer.showModal());

  /* Every dialog closes from its close button, or from a click on the dark area around it */
  $$('dialog').forEach((dialog) =>
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    }),
  );

  /* Current page. Package pages highlight their parent, set in <body data-parent="..."> */
  const clean = (path) => path.replace(/index\.html$/, '').replace(/\.html$/, '');
  const { parent } = document.body.dataset;
  $$('.nav a, .drawer nav a').forEach((link) => {
    const same = parent ? link.pathname.endsWith('/' + parent) : clean(link.pathname) === clean(location.pathname);
    if (same) link.setAttribute('aria-current', 'page');
  });
  button.classList.toggle('on', Boolean($('[aria-current]', menu)));

  /* Skip link: moves the keyboard to the page content */
  $('.skip').addEventListener('click', (e) => {
    e.preventDefault();
    $('#main').focus();
  });
})();
