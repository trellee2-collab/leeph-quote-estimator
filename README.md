# Leeph Studio website quote

A small quote estimator for [Leeph Studio](https://leephstudio.com). A prospect picks a real package, adds only priced options, and emails the result to leeph@leephstudio.com. It runs on its own, and it can sit in an iframe on the studio site.

Prices match the studio's approved sheet: Seed $500, Essentials $1,200, Optimum $2,000, Growth $4,000, Care $129/mo, Care Plus $249/mo, Care Lite $150/yr, and the published add-ons. Custom web app work is quoted in writing. There is no invented price, and Fiverr-only offers are not shown.

## Local development

Requires Node 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. Add `?embed=1` to preview the embed layout.

```bash
npm test
npm run build
npm run preview
```

`npm test` checks the pricing math. `npm run build` typechecks, then writes `dist/`.

## GitHub Pages

The live estimator is [https://trellee2-collab.github.io/leeph-quote-estimator/](https://trellee2-collab.github.io/leeph-quote-estimator/).

Pushes to `main` run [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml): install, test, typecheck, build, and deploy `dist/`. Vite uses `base: "./"`, so scripts, styles, and `favicon.svg` are relative URLs and load under `/leeph-quote-estimator/`.

The embed iframe `src` is [https://trellee2-collab.github.io/leeph-quote-estimator/?embed=1](https://trellee2-collab.github.io/leeph-quote-estimator/?embed=1).

## Deploy on Vercel

This is a static Vite app. It has no server and no environment variables. GitHub Pages is the published URL above. Vercel is an optional second host.

1. Import the repository in Vercel.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Deploy.

`vercel.json` already sets the build, the output folder, and two basic headers. It does not set `X-Frame-Options`, so the studio site can frame the page.

## Embed on Framer

Add an embed (or a custom code component) with an iframe and a short listener. The listener checks the Pages origin only. `event.origin` has no path, so the check is `https://trellee2-collab.github.io` and not `https://trellee2-collab.github.io/leeph-quote-estimator`.

```html
<iframe
  data-leeph-quote
  src="https://trellee2-collab.github.io/leeph-quote-estimator/?embed=1"
  title="Leeph Studio website quote"
  style="width:100%;border:0;min-height:720px"
></iframe>
<script>
  window.addEventListener("message", function (event) {
    if (event.origin !== "https://trellee2-collab.github.io") return;
    var data = event.data;
    if (!data || data.type !== "leeph-estimator-resize") return;
    var frame = document.querySelector("iframe[data-leeph-quote]");
    if (frame && frame.contentWindow === event.source) {
      frame.style.height = Math.ceil(data.height) + "px";
    }
  });
</script>
```

Or load [embed.js](https://trellee2-collab.github.io/leeph-quote-estimator/embed.js) from the deployment. It resizes any iframe with `data-leeph-quote`. The message is only a height. It does not include what the prospect selected.

`?embed=1` hides the mast and the footer. Below 960px the estimate bar sits in the page instead of fixed to the viewport, so the frame grows and shrinks with each step and with the details disclosure. The desktop ledger stays beside the step. Without the listener, the iframe still scrolls on its own if you give it a height.

The quote button uses `mailto:leeph@leephstudio.com`. Inside an iframe it opens in a new tab so the frame does not navigate away. Allow scripts on the embed. A sandbox without `allow-scripts` and `allow-popups` will block the tool and the email link.

Deep links set a starting point. Unknown keys are ignored.

| Query | Effect |
| --- | --- |
| `tier` | `seed`, `essentials`, `optimum`, `growth`, or `custom` |
| `for` | `trades`, `one-page`, `revamp`, `hiring`, or `product` |
| `pages`, `layout` | Page count, and `standard` or `custom` extra-page layout |
| `copy`, `reviews` | Copywriting pages, extra review rounds |
| `action` | `link`, `simple-form`, or `quote-form` |
| `forms` | `multiple` or `one` |
| `site`, `gbp`, `areas`, `logo`, `rush` | `1` turns the option on |
| `care` | `none`, `lite`, `care`, or `plus` |
| `ready` | `ready`, `gathering`, or `need-copy` |

Example: `?embed=1&tier=growth&care=plus`

## How the prices are mapped

- Seed includes 1 page. Essentials includes 3 content pages plus a Privacy page. Optimum includes up to 5 pages. Growth includes up to 6, so the Careers page is not charged as an extra.
- Extra pages are $175 (standard layout) or $295 (custom layout).
- Copywriting is $150 a page, or $600 for a 5-page set, then $150 for each page past 5.
- Rush is 25% of the one-time build (package plus add-ons), not of Care, and it is about half the normal timeline.
- The public estimator shows standard published rates.
- Projects under $5,000 are 50% at kickoff and 50% before publish. At $5,000 or more, payment is 40% / 30% / 30%. Essentials at exactly $1,200 can also be 3 payments of $400. Seed at exactly $500 is 2 payments of $250.
- Care Lite is Seed only. Care plans are not added onto a custom code build.
- The client pays Framer (Basic $120/yr, or Pro $360/yr when redirects or Growth require it) and the domain, in their own name.

Phone calls are the only live conversation this tool offers.
