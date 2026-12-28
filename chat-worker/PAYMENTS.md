# Online payments (PayPal, sandbox first)

Clients pay for a package (or a custom-project payment link) on PayPal's own secure page — with
their PayPal account or as a guest with Visa / Mastercard / Amex. This Worker creates the PayPal
order at the price set in `src/data/checkout.js`, captures and verifies the payment server-side, and
emails every result to `NOTIFY_EMAIL`. Code: `src/payments/` (provider-neutral core, `providers/paypal.js`).

**Status: sandbox (test money only).** On the public site the "Pay now" links stay hidden until
`PAYPAL_ENV` is `live`. Preview deployments (`<branch>.sheikhcreative.pages.dev`) show them in sandbox,
and these links always open the checkout:
`https://sheikhcreative.pages.dev/#pay/pilot` (also `#pay/starter`, `#pay/core`, `#pay/growth`).

## 1. PayPal sandbox app (done by the PayPal account holder)
1. Sign in at https://developer.paypal.com with the PayPal **Business** account that will receive payments.
2. *Apps & Credentials* → **Sandbox** → *Create App* (type: Merchant). Keep the **Client ID** and **Secret** ready.
3. In that app → *Webhooks* → *Add Webhook*:
   URL `https://abdullah-chat.abdullah-studio.workers.dev/pay/webhook/paypal`, events:
   Checkout order approved, Payment capture completed, Payment capture pending, Payment capture denied,
   Payment capture declined, Payment capture refunded, Payment capture reversed. Keep the **Webhook ID**.
4. *Testing tools → Sandbox accounts*: note the sandbox **Business** account email (it receives the test
   money) and use the sandbox **Personal** account (or a PayPal test card) to pay.

## 2. Email (Resend, free)
Sign up at https://resend.com **with `sheikhabdullahyameen5@gmail.com`** (the free test sender only
delivers to the account's own email) and create an API key. This also switches on the existing
Custom Project Builder proposal emails, which are not being sent today because no key is set.

## 3. Secrets — Cloudflare dashboard only, never in chat or in this repository
Workers & Pages → **abdullah-chat** → Settings → Variables and Secrets → *Add* → type **Secret**:

| Name | Value |
|---|---|
| `PAYPAL_CLIENT_ID` | sandbox app Client ID |
| `PAYPAL_CLIENT_SECRET` | sandbox app Secret |
| `PAYPAL_WEBHOOK_ID` | the webhook's ID |
| `PAYPAL_PAYEE_EMAIL` | sandbox Business account email (live: the real receiving PayPal email). Payments to any other account are flagged NEEDS REVIEW, never PAID. |
| `RESEND_API_KEY` | Resend API key |

Check: `https://abdullah-chat.abdullah-studio.workers.dev/pay/config` should say `"configured":true,"mode":"sandbox"`.

## How a payment is confirmed
1. `/pay/create` validates the client's details, takes the price from `src/data/checkout.js` (or a stored
   quote), saves the order (CHECKOUT OPEN) and sends the client to PayPal.
2. Back from PayPal, `/pay/return/paypal` **captures** the payment with PayPal's API. Only a COMPLETED capture
   whose amount, currency (and receiving account, if set) match the order becomes **PAID**.
3. Signed webhooks (verified with PayPal's verification API) settle anything that happens later: pending
   payments clearing, refunds, chargebacks, or a client who approved and closed the tab.
4. Each webhook event is processed once; each status is emailed once ([PAID], [PENDING], [FAILED],
   [CANCELLED], [NOT COMPLETED], [REFUNDED], [REVERSED], [NEEDS REVIEW]). Unsent emails are retried hourly.
5. Every order is in the private dashboard: `/admin/payments` (same password as `/admin/inquiries`).
   Custom projects: agree the price first, then create a payment link there.

## Before going live (not done yet)
- The PayPal account must be eligible and authorised for this business: the account holder's business is
  the seller, the account's business details are accurate, and the site names that seller and has terms and
  a refund policy. No borrowed or invented merchant identity.
- Create a **Live** app and live webhook, replace the three PayPal secrets with live values, set
  `PAYPAL_PAYEE_EMAIL` to the real receiving email, and change `PAYPAL_ENV` to `"live"` in `wrangler.toml`.
- Make one small real payment and refund it before announcing.

## Switching provider later
Add `src/payments/providers/<name>.js` with the same functions as `paypal.js`, register it in `PROVIDERS`
in `src/payments/index.js` and set `PAY_PROVIDER`. Prices, orders, emails, dashboard and the website's
checkout stay as they are.

## Tests
`test/payments/` holds a local PayPal + Resend mock and an end-to-end test (success, card, declined,
cancelled, pending, duplicate and forged webhooks, price tampering, abandoned checkouts, email retry,
custom links, mobile). See the header of `test/payments/run.md`.
