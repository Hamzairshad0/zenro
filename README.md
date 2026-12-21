# Zenro website

Static website for Zenro Automobiles, with an interactive 3D showroom built in three.js.

## Run it locally

Needs Node.js. There is nothing to install.

```
node preview.mjs
```

Then open http://localhost:4179

## Edit it

| File | What it holds |
| --- | --- |
| `public/config.js` | WhatsApp number, phone, email, address, social links. Enquiry forms do not send until `whatsapp` is filled in. |
| `build.mjs` | All page text and layout. Run `node build.mjs` after editing. |
| `art.mjs` | Logo and fallback drawings, used by `build.mjs`. |
| `public/style.css` | Styles |
| `public/bikes.js` | The 3D vehicles |
| `public/stage.js` | The showroom: camera, paint, lights, ride |
| `public/site.js` | Menu, forms, cost calculator |

Do not edit the `.html` files in `public/` by hand. `build.mjs` overwrites them.

## Publish it

Upload the contents of `public/` to any web host. three.js and the font load from public CDNs.

## Still placeholder

- The logo is a redraw, to be replaced with the official file.
- The 3D vehicles are concepts, not final Zenro models.
- The cost calculator starts with example figures.
