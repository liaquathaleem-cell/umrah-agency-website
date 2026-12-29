# Umrah Agency Pakistan website

The redesigned website for umrahagency.pk: 35 pages in plain HTML, CSS and JavaScript. There is nothing to install or build. Open `index.html` in a browser and the site works.

## Folder structure

```text
umrah-agency-website/
├── index.html                  Homepage
├── umrah-packages.html         All Umrah packages, with the filter
├── umrah-packages-2026.html    Umrah packages 2027 (keeps its current web address)
├── december-umrah-packages.html
├── umrah-in-ramadan.html
├── lahore-umrah-packages.html
├── hajj-packages.html
├── umrah-visa.html
├── about-us.html
├── reviews.html
├── contact-us.html
├── terms-conditions.html
├── privacy-policy.html
├── payment-security.html
├── cookies-policy.html
├── 404.html                    Page not found
├── umrah/                      16 Umrah package pages
├── hajj/                       4 Hajj package pages
├── assets/
│   ├── css/                    fonts, tokens, base, layout, components, pages, responsive
│   ├── js/                     config, helpers, navigation, photo-viewer, package-filter, forms
│   ├── images/                 logo, makkah-madinah/, hotels/
│   └── fonts/                  Marcellus and DM Sans
├── partials/                   The shared header and footer
├── data/prices.json            Every package price and deposit
├── tools/sync.mjs              Copies the header, footer and prices into all pages
├── docs/design-system.html     Colours, type, components and every state
├── sitemap.xml
└── package.json
```

Every page keeps the web address, title and description it has on the live website, so existing links and Google results keep working.

## Everyday changes

| To change                              | Edit                                             | Then                |
| -------------------------------------- | ------------------------------------------------ | ------------------- |
| Text on one page                       | That page's `.html` file                         | Refresh the browser |
| Colours, font sizes, spacing           | `assets/css/tokens.css`                          | Refresh the browser |
| WhatsApp number or email used by forms | `assets/js/config.js`                            | Refresh the browser |
| Header, menu or footer                 | `partials/header.html` or `partials/footer.html` | Run `npm run sync`  |
| A price or deposit                     | `data/prices.json`                               | Run `npm run sync`  |

`npm run sync` needs [Node.js](https://nodejs.org) 18 or newer. Do not edit between the `header:start` and `header:end` comments inside a page, or between the footer ones, because the next sync replaces them.

Two prices sit inside article text and are not in `prices.json`: "as low as PKR 210,000" in `umrah-packages-2026.html`, and the visa fee range in `umrah-visa.html`. The phone number and WhatsApp link in buttons are written in the pages, so use Find and Replace across the folder if the number changes.

## Forms

The forms check every answer first. What happens next depends on `formEndpoint` in `assets/js/config.js`:

- **Empty (how it is now):** the visitor's answers become a WhatsApp message or an email, and the visitor sends it.
- **Set to a form service address:** the answers are sent to that address, and the visitor sees a loading state, then success or an error.

To use a form service such as [Formspree](https://formspree.io):

1. Create an account and a new form there, and copy the form's address.
2. Paste it in `assets/js/config.js`: `formEndpoint: 'https://formspree.io/f/your-form-id',`
3. Send a test enquiry from each form and check that it arrives.

Any other service works if it accepts a normal form POST from another website and answers with a 2xx code when it succeeds.

The current live website sends its forms to its own server at `/send-inquiry`, with a security token and a security question. If this design is moved into that system, its developer needs to add those two parts to the forms.

### Form states

Each form shows its state as `data-state`: `idle`, `invalid`, `loading`, `error`, `ready` or `success`. See them all with the state switcher in `docs/design-system.html`. To set one from code:

```js
UA.forms.setState(document.querySelector('form[data-form]'), 'loading');
```

## Put it on GitHub

1. Install [Git](https://git-scm.com/downloads), and create a [GitHub](https://github.com) account if you do not have one.
2. On GitHub, create a new repository named `umrah-agency-website`. Choose **Private**. Do not add a README, .gitignore or license, because this folder already has what it needs.
3. Open this folder in VS Code, then open **Terminal > New Terminal**.
4. The first time you use Git on a computer, tell it who you are:

   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   ```

5. Run these commands one at a time. Replace `YOUR-USERNAME` with your GitHub username:

   ```bash
   git init -b main
   git add .
   git commit -m "Add redesigned website"
   git remote add origin https://github.com/YOUR-USERNAME/umrah-agency-website.git
   git push -u origin main
   ```

6. A browser window may ask you to sign in to GitHub. Sign in, then refresh the repository page to see the files.

After later changes:

```bash
git add .
git commit -m "Describe what changed"
git push
```

## Show it online with GitHub Pages (optional)

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save. On a free GitHub account this works only for public repositories, and the published site is public on every plan.

## Before going live

- [ ] Confirm the final prices in `data/prices.json`, then run `npm run sync`
- [ ] Set `formEndpoint` and send a test from each form
- [ ] Add the office photo in `about-us.html` and the map in `contact-us.html` (both show a grey box now)
- [ ] Test in Safari, Firefox and on a real phone
