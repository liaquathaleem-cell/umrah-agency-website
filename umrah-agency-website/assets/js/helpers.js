/* Small helpers shared by the other files. */
(() => {
  'use strict';
  UA.$ = (selector, root = document) => root.querySelector(selector);
  UA.$$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  UA.icon = (name, size = '') => `<svg class="i ${size}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  UA.whatsappLink = (text) => `https://wa.me/${UA.config.whatsapp}?text=${encodeURIComponent(text)}`;
  UA.emailLink = (subject, text) =>
    `mailto:${UA.config.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;

  /* A photo that cannot load shows a plain box with its description. */
  const failed = (img) => {
    img.removeAttribute('src');
    img.classList.add('failed');
  };
  document.addEventListener('error', (e) => e.target.matches?.('img[src]') && failed(e.target), true);
  UA.$$('img[src]').forEach((img) => img.complete && !img.naturalWidth && img.loading !== 'lazy' && failed(img));
})();
