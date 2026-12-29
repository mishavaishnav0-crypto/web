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
- `lib/store.js` – bag, wishlist and recent order numbers, saved in the visitor's browser

## Orders database

Orders are saved in Postgres, in one `orders` table (`db/schema.sql`). **Checkout can't take orders until this is set up.**

1. In the Vercel project open **Storage** and create a Neon Postgres database. This adds `DATABASE_URL` to the project.
2. Open the database's SQL editor and run the contents of `db/schema.sql`. Or put `DATABASE_URL` in `.env.local` and run `npm run db:setup`.
3. Redeploy.

To include the database tests, run `TEST_DATABASE_URL=postgres://... npm test` with a throwaway database.

## Orders dashboard

Set `ADMIN_PASSWORD` (at least 12 characters) in Vercel and redeploy, then open `/admin`. It lists orders and moves them from new to packed, shipped and completed. Completing a cash order also marks the cash as received. Changing the password signs everyone out.

Pack only orders shown as **New**. Orders under **Not paid** have no confirmed payment; **Check payment** asks PhonePe again.

## Customer sign-in

Customers sign in with a 6-digit code sent to their email; there are no passwords. It needs `DATABASE_URL`, `GMAIL_USER` and `GMAIL_APP_PASSWORD` (see below). Its tables are created on first use. Without Gmail, customers can still order as guests.

A code works once, for 10 minutes and 5 tries. Limits: one code a minute and 5 an hour per email, 30 an hour per network, and 300 a day in total, because Gmail allows about 500 emails a day.

## New order alerts

The shop gets one Gmail and one WhatsApp message for each cash or pay-at-store order, and for each online order once its payment is confirmed. Both are optional. Add the variables in Vercel for Production, redeploy, then press **Send test alert** at the bottom of `/admin`.

**Gmail.** Turn on 2-Step Verification for the Google account, then create a password at https://myaccount.google.com/apppasswords.

| Variable | Value |
|---|---|
| `GMAIL_USER` | The Gmail address that sends the alerts |
| `GMAIL_APP_PASSWORD` | The 16-letter app password. Not the normal password |
| `ALERT_EMAIL` | Optional. Where alerts go, if not to `GMAIL_USER`. Separate several with commas |

**WhatsApp.** Uses Meta's official WhatsApp Cloud API.

1. At https://developers.facebook.com/apps create an app with **Connect with customers through WhatsApp**.
2. In **API Setup**, note the **Phone number ID** of the From number and add the shop's number as a To recipient.
3. In WhatsApp Manager create a **Utility** template named `new_order`, language **English** (`en`), with this body, and wait for approval:

   ```text
   New order {{1}} from {{2}}.
   Items: {{3}}
   Total: {{4}}
   Delivery: {{5}}
   Open the shop dashboard to see the details.
   ```
4. In Business Settings > **System users**, create a user, assign it the app and the WhatsApp account, and generate a token with `whatsapp_business_messaging`. The token from API Setup expires quickly, so don't use it here.

| Variable | Value |
|---|---|
| `WHATSAPP_TOKEN` | The system user's token. Keep it secret |
| `WHATSAPP_PHONE_ID` | The Phone number ID, not the phone number |
| `WHATSAPP_TO` | Optional. Who gets the alert, with country code. Default: the shop phone in `lib/site.js` |
| `WHATSAPP_TEMPLATE`, `WHATSAPP_TEMPLATE_LANG` | Optional. Defaults `new_order` and `en` |

## Policies

The contact, delivery, refund, terms and privacy pages are in `lib/policies.js`. Shop contact details are in `lib/site.js`.

## Payments (PhonePe)

Customers pay on PhonePe's hosted page with any UPI app (PhonePe, Paytm, GPay), card or net banking. Prices are recalculated on the server, and an order counts as paid only after the server asks PhonePe.

Set these in Vercel under **Settings > Environment Variables**, then redeploy. Never commit them.

| Variable | Value |
|---|---|
| `PHONEPE_CLIENT_ID` | From PhonePe Business > Developer Settings > API keys |
| `PHONEPE_CLIENT_SECRET` | Same page. Keep it secret |
| `PHONEPE_CLIENT_VERSION` | Same page |
| `PHONEPE_ENV` | `sandbox` for testing, `production` for real payments |

Until all four and `DATABASE_URL` are set, checkout offers only cash on delivery / pay at store. The customer, address and items are sent with each payment as `udf1`-`udf10`.

## Not live-ready yet

- Alerts are tried twice at most, then logged as `[alerts]`. `/admin` always has every order.
- If a customer pays and closes the browser before returning to the site, the order stays under **Not paid**, with no alert, until someone presses **Check payment**.
