# Zenro website

Static website for Zenro Automobiles: 18 pages, no framework, nothing to install.

## Run it locally

```
node preview.mjs
```

Then open http://localhost:4179

## Edit it

| File | What it holds |
| --- | --- |
| `public/config.js` | WhatsApp number, phone, email, address, social links. Enquiry forms do not send until `whatsapp` is filled in. |
| `content.mjs` | Words for the models, guides, questions, comparison tables and bike finder |
| `build.mjs` | Page layouts and the rest of the text |
| `art.mjs` | Logo |
| `public/style.css` | Styles |
| `public/viewer.js` | Turning, painting and taking apart the bikes |
| `public/site.js` | Menu, forms, calculators, bike finder |

After editing `content.mjs`, `build.mjs` or `art.mjs`, run `node build.mjs`. Do not edit the `.html` files by hand, because that command overwrites them.

## The bike pictures

Every angle, colour and exploded view in `public/img` is a picture made in advance from the 3D models in `studio/`, so visitors' devices do no 3D work. To change a model, edit `studio/bikes.js`, then run `node studio/render.mjs` (needs Playwright; takes about four minutes).

## Publish it

Upload the contents of `public/` to any web host.

## Keep up to date

- Road photographs load from Unsplash and are listed at the top of `build.mjs` (`PH`). Replace them with real Zenro photographs when you have them.
- The logo is a redraw, and the vehicles are concepts, not final Zenro models.
- Petrol and electricity prices in the calculator, and the subsidy and registration guides, were checked on 21 December 2026.
