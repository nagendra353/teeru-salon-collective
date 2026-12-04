# Teeru preview accounts and credit setup

The AI hairstyle preview uses Cloudflare Workers, Cloudflare D1, Fal.ai, and (when enabled) Razorpay.

## Free pilot infrastructure

Cloudflare Workers and D1 can fit within their free allocations for a small pilot. The free allocation has usage limits; monitor usage as the site grows.

Each new account receives one welcome preview credit. A credit is reserved before the Fal request and returned if generation fails. Checkout remains hidden until keys and packs are configured.

## Cloudflare settings

In Cloudflare open **Workers & Pages → teeru-salon-collective → Settings → Variables and Secrets**. Add encrypted secrets:

- `FAL_KEY`: Fal.ai API key. Generation needs this key and Fal balance.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`: add only when payments are ready.

Under **Bindings**, confirm D1 database `teeru_accounts` is bound as `TEERU_DB`.

Credit packs use a non-secret variable `TEERU_CREDIT_PACKS`, for example:
`[{"id":"starter","name":"Starter","credits":5,"amountPaise":19900,"currency":"INR"}]`
Do not publish packs before approved pricing and Razorpay credentials are ready.

Configure the Razorpay webhook URL as:
`https://teeru-salon-collective.gullapudinagendra.workers.dev/api/teeru/billing/webhook`
Subscribe to `payment.captured`. Store the webhook secret only as an encrypted Cloudflare secret. Razorpay charges a transaction fee for successful payments.

## Pilot limitations

This version does not send email verification, password reset links, or email receipts. One free credit is issued to every new account, so this is suitable for a controlled pilot rather than a broad public launch. Before marketing publicly, add verified email, bot protection, privacy/retention terms, and customer support. Parent or guardian consent is required before a child’s photo is sent to Fal.

Never put API keys in browser code, a public GitHub file, or a screenshot.
