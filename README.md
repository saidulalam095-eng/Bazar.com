# গ্রামবাংলা বাজার

A Bangla-first, responsive storefront prototype for a Bangladesh marketplace starting in Munshiganj and Chattogram.

## Run locally

This is a dependency-free static site. From this directory, run:

```sh
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Edit the catalog

Update `window.SHOP_PRODUCTS` in `products.js`. Each product has an `id`, Bangla `name`, `englishName` (used by search), `category`, Taka `price`, `unit`, `badge`, an illustrative `symbol`, and a color theme. Product categories also populate the filters automatically.

## Important: prototype only

Cart and checkout interactions run in the browser as a UI preview. This repository does **not** create or save real orders, send emails, charge bKash, or process cash-on-delivery orders. Do not collect or store customers' actual details through this prototype.

Before accepting real orders:

- Add a server-side order API with input validation, rate limits, secure sessions/CSRF protection where applicable, and access controls for order management.
- Integrate bKash through its official merchant checkout/API flow on the server. Keep merchant credentials in server-side environment secrets, verify payment status server-side, and never request or store a customer's bKash PIN or OTP.
- Save order and payment state in a protected database; verify provider callbacks/signatures and make order creation/payment updates idempotent.
- Implement delivery coverage, delivery fees, order confirmation and cancellation/refund processes for Munshiganj, Chattogram, and any additional districts.
- Publish a privacy policy and terms, and configure HTTPS, security headers, backups and operational monitoring.

The sample bKash checkout option is illustrative only; it does not open a payment flow.
