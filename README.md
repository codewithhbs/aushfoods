# Aushfoods

B2B enquiry website with a shop, customer accounts and a point of sale. `frontend/` Next.js 16, `backend/` Express + MongoDB, admin at `/admin`.
Structure and API list: `docs/STRUCTURE.md`.

## Run locally
Needs Node 20.10+ and MongoDB. Redis is optional (cache only). In development the sign-in code is printed in the backend console.

```bash
cd backend && npm install
# first create backend/.env with two lines: ADMIN_EMAIL=... and ADMIN_PASSWORD=... (12+ characters)
npm run seed
npm run demo-shop                 # optional: test prices so the shop has products (-- --remove to undo)
npm run dev                       # http://localhost:4000 (nodemon restarts on src/ and .env changes)

cd ../frontend && npm install
npm run dev                       # http://localhost:3000
```
The frontend needs no `.env` file in development.

## Deploy on a VPS (Ubuntu)

1. Install Node 22, MongoDB 8, Redis (`apt install redis-server`, keep it bound to 127.0.0.1), nginx; `npm i -g pm2`.
2. Create a database user, and enable `security.authorization` in `/etc/mongod.conf`:
   ```js
   use aushfoods
   db.createUser({ user: 'aushfoods', pwd: passwordPrompt(), roles: ['readWrite'] })
   ```
3. Copy the code to `/var/www/aushfoods`.
4. `cp backend/.env.example backend/.env` and `cp frontend/.env.example frontend/.env.production`, then fill them.
5. Backend first, because the frontend build reads content from the API:
   ```bash
   cd /var/www/aushfoods/backend
   npm ci && npm run seed
   pm2 start ../deploy/ecosystem.config.js --only aushfoods-api
   cd ../frontend
   npm ci && npm run build
   pm2 start ../deploy/ecosystem.config.js --only aushfoods-web
   pm2 save && pm2 startup
   ```
6. Remove `ADMIN_PASSWORD` from `backend/.env`.
7. Cloudflare: proxied A records for `@` and `www`, create an Origin Certificate, save it to `/etc/ssl/aushfoods/`, SSL mode **Full (strict)**. Add a Turnstile widget and put both keys in the env files.
8. `cp deploy/nginx.conf /etc/nginx/sites-available/aushfoods`, link it into `sites-enabled`, `nginx -t && systemctl reload nginx`.
9. Firewall: allow only 22, 80, 443.
10. Back up daily: `mongodump --uri="$MONGODB_URI" --archive=backup.gz --gzip`.

Update later: `git pull`, then repeat the build commands and `pm2 restart all`.

## WhatsApp templates
Create both in Meta WhatsApp Manager (category Utility, language English) with exactly these bodies.
The receiving number goes in Admin > Settings; it must differ from the sending business number.

`aushfoods_new_lead`
```
New Aushfoods Inquiry

Buyer: {{1}}
WhatsApp: {{2}}
Email: {{3}}
Type: {{4}}
Products and specs: {{5}}

Open the admin panel for the full record.
```

`aushfoods_factory_inquiry` (one is sent per product)
```
Procurement Inquiry - Aushfoods

Product: {{1}}
Quantity: {{2}}
Required Specs: {{3}}
Mandatory Docs: {{4}}
Packing: {{5}}

Please share your best Ex-Factory / FOR Delhi rate per kg, MOQ, and latest COA.
```
Template variables cannot contain line breaks, so long enquiries are shortened on WhatsApp. The admin panel and email keep the full text.

The factory message never includes buyer notes, and names, company, phone numbers, emails and links are stripped from the other fields.
It is automatic filtering: read it before forwarding, since a buyer can describe themselves in words no filter will catch.

`aushfoods_otp` (category **Authentication**, with the "Copy code" button). Meta writes the body; the code is its only variable.
Without this template customers cannot sign in on the live site.

## Shop and POS
1. Admin > Products: tick **Sell in shop and POS** and set the tax %.
2. On the same product page, add **variants** (up to 3 options such as Pack size and Mesh), each with price and stock. Empty stock means not tracked.
3. The shop lists only products that have both. No prices are seeded.

- Online orders are cash on delivery, bank transfer or Razorpay.
- POS takes cash, UPI, card or bank transfer and marks the sale paid and delivered. It records the payment type; it does not talk to a card machine.
- Cancelling an order returns its stock.

## Razorpay
1. Put the key ID and secret in `backend/.env`.
2. Razorpay Dashboard > Account & Settings > Payment Capture: turn on automatic capture.
3. Add a webhook to `https://aushfoods.com/api/payments/razorpay/webhook` with events `payment.captured` and `order.paid`; put its secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Test with `rzp_test_` keys before using live keys.

An unpaid online order holds stock for 30 minutes, then is cancelled. Refunds are made in the Razorpay dashboard.

## Invoices
PDF from the customer's order page, the admin order page and after a POS sale, once the order is paid or confirmed.
Set the GSTIN and state in Admin > Settings and the HSN code on each product. Same state shows CGST + SGST, otherwise IGST.
Numbering is `INV/<financial year>/00001`, given on first download. Credit notes, e-invoicing (IRN) and exports are not covered.
Have your accountant check the format.

## Before launch
- [ ] Add pack sizes, prices, stock and GST rates.
- [ ] Add shop terms: delivery, returns and refunds. The privacy policy should also mention accounts and orders.
- [ ] Confirm the claims taken from the content file: FSSAI, ISO 22000, GMP, APEDA and Spices Board registration, NABL testing, 3–4 day samples, sample fee credit.
- [ ] Set the WhatsApp number (Admin > Settings).
- [ ] Fill product specifications. Only Beetroot Powder (example values from the quote form file), Curcumin 95% and Stevia Reb-A have any.
- [ ] Replace the placeholder photographs with your own (Admin). They are Creative Commons images from Wikimedia Commons, hotlinked, and their credit line must stay while you use them.
- [ ] Have the privacy policy and terms reviewed; they are plain drafts.
- [ ] Add GA4 ID and Search Console code (Admin > Settings), then submit `/sitemap.xml`.

## What is editable
Home hero slides are edited in Admin > Page text > Home (`npm run seed` adds them to an existing database).
Catalogue, industries, blog, FAQs, page text, labels, photos, contact details and SEO are edited in the admin.
Form validation messages, the error screen and the admin's own labels are in code.

## Image uploads (Cloudflare R2)

1. Cloudflare dashboard > R2 > create a bucket.
2. Bucket > Settings: connect a custom domain (or enable the r2.dev URL for testing). That address is `R2_PUBLIC_URL`.
3. R2 > Manage API tokens > create a token with Object Read & Write on the bucket.
4. Fill `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` in `backend/.env` and restart.

Uploads are rotated upright, limited to 1600 px and saved as WebP.

## Policy pages

Privacy, terms, refund, cancellation, shipping, disclaimer and cookie pages are edited in Admin > Page text.
The seeded wording is a draft. Have it checked by a legal adviser before going live.
