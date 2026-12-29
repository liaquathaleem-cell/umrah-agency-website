/* Design system page only: buttons that put the sample form into each state. */
(() => {
  'use strict';
  const { $, $$ } = UA;
  const form = $('[data-state-demo] form');
  const buttons = $$('[data-set-state]');
  if (!form) return;

  const show = (state) => {
    const fields = $$('input[required]', form);
    fields.forEach((field) => {
      field.value = '';
      field.removeAttribute('aria-invalid');
      $(`#${field.id}-msg`).innerHTML = '';
      if (state === 'invalid') UA.forms.check(field);
    });
    UA.forms.setState(form, state, state === 'invalid' ? '2 answers need your attention.' : '');
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.setState === state));
  };
  buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.setState)));
})();
