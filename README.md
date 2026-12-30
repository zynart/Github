# OTC store

A storefront for over-the-counter medicines and health products. Open `index.html` in a browser. There is nothing to install or build.

- `js/data.js`: store name, contact and licence details, delivery fees, categories and products. **Start here.**
- `js/app.js`: pages, cart, search and filters
- `css/styles.css`: design
- `docs/REVERSE-ENGINEERING.md`: what was learned about Jumia, and pharmacy rules to check
- `tests/store.test.js`: browser tests, run with `node tests/store.test.js` (needs Playwright)

## Before launch

1. Replace the sample products, prices, stock and order limits.
2. Have the superintendent pharmacist approve every use, warning and dosage. Optional product fields: `dosage`, `nafdac`, `maker`.
3. Fill in the store, PCN licence and pharmacist details. Optional store fields: `pcnLogo` (image path), `returns`.
4. Add a server for orders, payments, stock and price checks. Checkout is a preview: it takes no payment and sends nothing.
