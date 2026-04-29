# Red Village Deployment

## Current State

This repository now has two backend paths:

- `cloudfunctions/main`
  Preferred release path for Mini Program production.
- `server/`
  Transitional local/public Node backend, still used for the current payment mock and server fallback flow.

For a real public release, treat CloudBase as the primary data backend and treat `server/` as optional integration infrastructure.

## What Is Already Prepared

- Anonymous tourist browsing is enabled by default.
- Role model is unified in frontend session handling:
  - `tourist`
  - `villager`
  - `committee`
- Frontend critical flows now prefer cloud functions through `utils/live-api.js`.
- Cloud function root is configured in `project.config.json`.
- A CloudBase function entry exists at `cloudfunctions/main/index.js`.

## Required Before Release

### 1. Configure CloudBase

1. Create a CloudBase environment in Tencent Cloud.
2. Copy `cloudbaserc.json.example` to `cloudbaserc.json`.
3. Fill your real `envId`.
4. Update `utils/cloud.js`:

```js
const CLOUD_ENV_ID = "your-real-cloudbase-env-id";
```

### 2. Deploy Cloud Functions

Use WeChat Developer Tools or CloudBase CLI to deploy:

- `cloudfunctions/main`

Collections expected by the cloud function:

- `users`
- `products`
- `product_reviews`
- `orders`
- `notices`
- `repair_requests`

Recommended indexes:

- `users.openid`
- `users.phone + users.role`
- `products.approvalStatus + products.createdAt`
- `product_reviews.status + product_reviews.createdAt`
- `orders.sellerPhone + orders.createdAt`

### 3. Fill Production Payment Info

If you want real WeChat Pay, create `server/.env` from `server/.env.example` and fill:

- `WX_APPSECRET`
- `WX_MCH_ID`
- `WX_MCH_KEY`
- `WX_NOTIFY_URL`

Without this, payment is still not publishable as a real settlement flow.

## Release Checklist

### Mini Program

- `appid` is a real production Mini Program `appid`
- request domain configuration is complete if `server/` is still used
- privacy policy and user agreement are configured
- village committee review accounts are verified

### CloudBase

- cloud function deployed successfully
- collections created
- permission rules configured
- production environment tested with real accounts

### WeChat Pay

- merchant mode selected:
  - direct merchant
  - service provider / sub-merchant
- notify callback is publicly reachable via HTTPS
- paid order status is confirmed by callback or active order query
- refund and reconciliation flow is implemented before launch

## Important Remaining Gaps

These are not fully solved by code alone and must be completed before publication:

- real payment merchant architecture
- formal committee account issuance and review process
- CloudBase permission rules
- logistics / shipment proof / receipt confirmation refinement
- production data migration and initialization

## Recommended Next Coding Step

1. Move `createPrepay / confirmPayment` out of local/server fallback and into a production payment path.
2. Add explicit CloudBase collection permission rules.
3. Add shipment fields:
   - receiver
   - address
   - carrier
   - trackingNo
   - shippedAt
4. Add admin review reason input and audit log persistence.
