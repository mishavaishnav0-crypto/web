# K-POP & Trendy — web

Storefront for K-POP & Trendy Imitation Shop, Udaipur. Next.js (React, rendered on a Node server).

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build && npm start
```

## Deploy to Vercel

1. In Vercel choose **Add New > Project** and import this repository.
2. Leave the settings as detected (Next.js, root directory `./`).
3. Press **Deploy**. Every later push to `main` redeploys.

No environment variables are required: canonical links, the sitemap and structured data use the Vercel production domain. To force a different address, set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) and redeploy. On other hosts, set it before building.

## Code

- `lib/catalog.js` – products and prices (single source)
- `lib/pricing.js` – totals, delivery, promo codes
- `lib/store.js` – bag, wishlist, account and orders, saved in the visitor's browser

## Not live-ready yet

Sign-in, payment and orders are demo only. No passwords are checked, no money is taken and orders are not sent to the shop. Connect real authentication, a payment gateway and an order database before selling.
