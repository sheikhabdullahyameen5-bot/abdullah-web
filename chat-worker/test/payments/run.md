# Running the payment tests locally

Nothing here talks to the real PayPal or Resend: `mock.cjs` stands in for both on 127.0.0.1:8790.

```bash
node chat-worker/test/payments/mock.cjs &
cd chat-worker && npx wrangler dev --port 8787 --ip 127.0.0.1 --test-scheduled \
  --var PAYPAL_API_BASE:http://127.0.0.1:8790 --var RESEND_API_BASE:http://127.0.0.1:8790 \
  --var PAYPAL_CLIENT_ID:test-client --var PAYPAL_CLIENT_SECRET:test-secret --var PAYPAL_WEBHOOK_ID:WH-TEST \
  --var PAYPAL_PAYEE_EMAIL:merchant@sandbox.test --var RESEND_API_KEY:re_test --var ADMIN_PASSWORD:adminpass \
  --var ADMIN_ALLOW_HTTP:1 --var ALLOWED_ORIGINS:http://127.0.0.1:4173 --var PAY_SITE_URL:http://127.0.0.1:4173/ \
  --var PAY_ABANDON_MINUTES:1 &
cd .. && VITE_PAY_API=http://127.0.0.1:8787 VITE_PAY_PREVIEW=1 npx vite build --outDir /tmp/pay-site
(cd /tmp/pay-site && python3 -m http.server 4173 --bind 127.0.0.1 &)
node chat-worker/test/payments/e2e.cjs     # about 4 minutes (it waits out the rate limit and the hourly job)
```
The PAYPAL_API_BASE / RESEND_API_BASE overrides are only honoured for localhost addresses.
