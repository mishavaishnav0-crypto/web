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

Canonical links, the sitemap and structured data use the Vercel production domain automatically. Online payment needs the variables below. To force a different address, set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) and redeploy. On other hosts, set it before building.

## Code

- `lib/catalog.js` – products and prices (single source)
- `lib/pricing.js` – totals, delivery, promo codes
- `lib/store.js` – bag, wishlist, account and orders, saved in the visitor's browser

## Payments (PhonePe)

Customers pay on PhonePe's hosted page with any UPI app (PhonePe, Paytm, GPay), card or net banking. Prices are recalculated on the server, and an order counts as paid only after the server asks PhonePe.

Set these in Vercel under **Settings > Environment Variables**, then redeploy. Never commit them.

| Variable | Value |
|---|---|
| `PHONEPE_CLIENT_ID` | From PhonePe Business > Developer Settings > API keys |
| `PHONEPE_CLIENT_SECRET` | Same page. Keep it secret |
| `PHONEPE_CLIENT_VERSION` | Same page |
| `PHONEPE_ENV` | `sandbox` for testing, `production` for real payments |

Until all four are set, checkout offers only cash on delivery / pay at store. The customer, address and items are sent with each payment as `udf1`-`udf10`.

## Not live-ready yet

- Orders are not saved in a database or sent to the shop. **Cash on delivery and pay-at-store orders exist only in the customer's browser.**
- Sign-in is a demo; passwords are not checked.
