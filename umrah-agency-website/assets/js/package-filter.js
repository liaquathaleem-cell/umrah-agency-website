/* Package lists: filter by star and nights, with selected, disabled and empty states. */
(() => {
  'use strict';
  const { $, $$ } = UA;
  const cards = $$('[data-packages] .card');
  if (!cards.length) return;

  const chips = $$('.chip[data-star]');
  const nightsSelect = $('[data-nights-filter]');
  const empty = $('.empty');
  const startStar = $('.chip[data-star="0"]') ? 0 : 3; // the homepage has no "All" button, so it starts on 3 star
  const filter = { star: startStar, nights: 0 }; // 0 means any

  const matching = (star, nights) =>
    cards.filter((c) => (!star || +c.dataset.st === star) && (!nights || +c.dataset.n === nights));

  function apply() {
    const results = matching(filter.star, filter.nights);
    cards.forEach((card) => (card.hidden = !results.includes(card)));
    $$('.group').forEach((group) => (group.hidden = !$('.card:not([hidden])', group)));
    chips.forEach((chip) => {
      const star = +chip.dataset.star;
      chip.setAttribute('aria-pressed', star === filter.star);
      chip.disabled = star !== filter.star && !matching(star, filter.nights).length;
    });
    if (nightsSelect) showCount(results);
  }

  function showCount(results) {
    const { star, nights } = filter;
    if (nights && ![...nightsSelect.options].some((o) => +o.value === nights)) {
      nightsSelect.add(new Option(`${nights} nights`, nights));
    }
    nightsSelect.value = nights;
    $('[data-count]').textContent = results.length === 1 ? '1 package' : `${results.length} packages`;
    empty.hidden = results.length > 0;
    if (results.length) return;

    const closest = matching(star, 0)
      .map((c) => +c.dataset.n)
      .sort((a, b) => Math.abs(a - nights) - Math.abs(b - nights))[0];
    const button = $('[data-nearest]', empty);
    button.dataset.nearest = closest;
    button.textContent = `Show ${closest} nights`;
    $('[data-empty-text]', empty).textContent =
      `We do not list a ${star ? `${star} star ` : ''}package for ${nights} ${nights === 1 ? 'night' : 'nights'}. ` +
      'See the closest length, or ask us on WhatsApp.';
  }

  const change = (values, moveFocus) => {
    Object.assign(filter, values);
    apply();
    if (moveFocus) $('.chip[aria-pressed="true"]').focus();
  };
  chips.forEach((chip) => chip.addEventListener('click', () => change({ star: +chip.dataset.star })));
  nightsSelect?.addEventListener('change', () => change({ nights: +nightsSelect.value }));
  $('[data-reset]')?.addEventListener('click', () => change({ star: startStar, nights: 0 }, true));
  $('[data-nearest]')?.addEventListener('click', (e) => change({ nights: +e.target.dataset.nearest }, true));

  /* Answers from the homepage search arrive in the address: ?category=4+star&nights=10+nights */
  if (nightsSelect) {
    const query = new URLSearchParams(location.search);
    const star = parseInt(query.get('category'), 10) || 0;
    filter.star = $(`.chip[data-star="${star}"]`) ? star : 0;
    filter.nights = Math.max(0, parseInt(query.get('nights'), 10) || 0);
  }
  apply();
})();
