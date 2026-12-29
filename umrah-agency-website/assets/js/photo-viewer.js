/* Package photos: opens a photo larger, with previous and next. */
(() => {
  'use strict';
  const { $, $$ } = UA;
  const viewer = $('#viewer');
  const shots = $$('.shot');
  if (!viewer || !shots.length) return;

  const photo = $('img', viewer);
  const previous = $('[data-step="-1"]', viewer);
  const next = $('[data-step="1"]', viewer);
  let current = 0;

  const show = (index) => {
    const image = $('img', shots[index]);
    current = index;
    photo.src = image.src;
    photo.alt = image.alt;
    $('#viewer-count').textContent = `Photo ${index + 1} of ${shots.length}`;
    previous.disabled = index === 0;
    next.disabled = index === shots.length - 1;
  };
  const step = (by) => shots[current + by] && show(current + by);

  shots.forEach((shot, index) =>
    shot.addEventListener('click', () => {
      show(index);
      viewer.showModal();
    }),
  );
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
})();
