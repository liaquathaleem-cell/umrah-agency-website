/*
 * Updates the parts that repeat on many pages. Run it with: npm run sync
 *
 *   partials/header.html and partials/footer.html  are copied into every page
 *   data/prices.json                               fills every price and deposit on every page
 *
 * It needs Node.js 18 or newer, and nothing else to install.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
const prices = JSON.parse(read('data/prices.json'));
const partials = { header: read('partials/header.html').trim(), footer: read('partials/footer.html').trim() };
const indent = (text) => text.replace(/^(?=.)/gm, '    ');
const money = (n) => `PKR ${n.toLocaleString('en-US')}`;

function packageFor(key, page) {
  const found = prices[key];
  if (!found || !Number.isInteger(found.price) || !Number.isInteger(found.deposit)) {
    throw new Error(`${page}: "${key}" needs a whole-number price and deposit in data/prices.json`);
  }
  return found;
}

const pages = ['', 'umrah', 'hajj', 'docs'].flatMap((folder) =>
  readdirSync(join(root, folder))
    .filter((name) => name.endsWith('.html'))
    .map((name) => join(folder, name)),
);

let changed = 0;
const updates = pages.map((page) => {
  const before = read(page);
  const up = page === '404.html' ? '' : relative(dirname(join(root, page)), root).replaceAll('\\', '/');
  const base = up ? `${up}/` : '';
  const key = page.replaceAll('\\', '/').replace(/\.html$/, '');
  let html = before;

  for (const [name, content] of Object.entries(partials)) {
    const block = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
    if (!block.test(html)) throw new Error(`${page}: the ${name}:start and ${name}:end comments are missing`);
    html = html.replace(
      block,
      (_, start, end) => `${start}\n${indent(content.replaceAll('{{root}}', base))}\n    ${end}`,
    );
  }
  html = html.replace(/(data-price="([^"]+)"\s*>)[^<]*/g, (_, tag, id) => tag + money(packageFor(id, page).price));
  html = html.replace(/(data-deposit="([^"]+)"\s*>)[^<]*/g, (_, tag, id) => tag + money(packageFor(id, page).deposit));
  html = html.replace(
    /(data-price-from="([^"]+)"\s*>)[^<]*/g,
    (_, tag, ids) => tag + money(Math.min(...ids.split(/\s+/).map((id) => packageFor(id, page).price))),
  );
  if (prices[key]) {
    const { price, deposit } = packageFor(key, page);
    html = html.replace(
      /from PKR [\d,]+ per person with just PKR [\d,]+ deposit/g,
      `from ${money(price)} per person with just ${money(deposit)} deposit`,
    );
  }
  return { page, html, isNew: html !== before };
});

/* Nothing is saved unless every page was fine */
for (const { page, html, isNew } of updates) {
  if (!isNew) continue;
  writeFileSync(join(root, page), html);
  console.log(`Updated ${page}`);
  changed += 1;
}
console.log(
  changed ? `${changed} of ${pages.length} pages updated.` : `All ${pages.length} pages are already up to date.`,
);
