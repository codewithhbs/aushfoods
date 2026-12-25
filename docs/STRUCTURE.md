# Structure

```
aushfoods/
  backend/src/
    models/        Mongoose models
    routes/        public, enquiries, admin
    middleware/    auth, errors
    services/      notify (WhatsApp + email), blind message, revalidate
    seed/          seed script and seed data
  frontend/
    app/(site)/    public pages
    app/admin/     admin panel
    components/    UI
    lib/           API client, SEO, types
  deploy/          PM2, nginx
```

## Models
AdminUser, Pillar, Category, Product, Industry, Post, Faq, Page, Settings, Redirect, Lead.

## API

Public (no auth)

| Method | Path | Returns |
|---|---|---|
| GET | /api/health | status |
| GET | /api/public/bootstrap | settings, menu tree, industries |
| GET | /api/public/pages/:key | page text + SEO |
| GET | /api/public/pillars/:slug | pillar + categories |
| GET | /api/public/categories/:slug | category + products |
| GET | /api/public/products/:slug | product, category, pillar, industries, related |
| GET | /api/public/industries, /industries/:slug | industries |
| GET | /api/public/posts, /posts/:slug | blog |
| GET | /api/public/faqs | FAQs |
| GET | /api/public/catalog | products with default specs (quote form) |
| GET | /api/public/sitemap | all indexable paths |
| GET | /api/public/redirects | 301 map for changed slugs |
| POST | /api/enquiries | save lead, then notify |
| GET | /api/public/shop, /api/public/shop/:slug | filtered, paged shop |
| POST | /api/auth/otp, /api/auth/verify, /api/auth/logout | sign in or register |
| GET, PATCH | /api/auth/me | customer profile |
| POST | /api/shop/quote | price a guest cart |
| GET, PUT | /api/shop/cart | |
| POST | /api/shop/cart/merge | after sign-in |
| GET, POST | /api/shop/orders | |
| GET | /api/shop/orders/:number | |
| GET | /api/shop/config | is online payment on |
| POST | /api/shop/orders/:number/pay, /verify | Razorpay |
| GET | /api/shop/orders/:number/invoice | PDF |
| POST | /api/payments/razorpay/webhook | signed by Razorpay |
| GET, PUT | /api/admin/products/:id/variants | |
| GET | /api/admin/orders/:id/invoice | PDF |

Admin (JWT in httpOnly cookie)

| Method | Path |
|---|---|
| POST | /api/admin/login, /api/admin/logout |
| GET, POST | /api/admin/users |
| GET, PATCH | /api/admin/users/:id (profile, cart, cart history, orders) |
| GET | /api/admin/carts, /api/admin/orders |
| GET, PATCH | /api/admin/orders/:id |
| GET | /api/admin/pos/items |
| POST | /api/admin/pos/orders |
| GET | /api/admin/me |
| GET, POST | /api/admin/:resource (pillars, categories, products, packs, industries, posts, faqs, pages). Lists take page, limit, q and filters; all=1 returns everything |
| GET, PUT, DELETE | /api/admin/:resource/:id |
| GET, PUT | /api/admin/settings |
| POST | /api/admin/upload (Cloudflare R2) |
| GET | /api/admin/leads, /api/admin/leads/export.csv |
| GET, PATCH | /api/admin/leads/:id |
| POST | /api/admin/leads/:id/resend |
