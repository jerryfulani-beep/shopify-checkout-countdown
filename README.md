# Checkout Countdown Timer

A Shopify Checkout UI extension for a development store. It displays a non-blocking countdown in the buyer's language (English or Spanish), defaults to 10:00, and lets the merchant choose the duration in the checkout editor.

## Requirements

- Node.js 22.12+ (a current LTS release is recommended), npm and Git.
- A Shopify account with app development permissions.
- A **Shopify Plus development store** (not a paid live-store subscription), ideally created with demo data. Go to https://dev.shopify.com/dashboard → Stores → Create dev store → choose Plus and generated test data.
- English and Spanish published and enabled in your development store's market.

## Run locally

1. Extract this project and open the `shopify-checkout-countdown` folder in VS Code. From its terminal (Command Prompt on Windows):

   ```sh
   node --version
   npm --version
   npm ci
   npm test
   npm run build
   ```

2. Link this project to a **new** app in your Shopify development organization. This replaces the placeholder client ID and configuration in `shopify.app.toml`; do not use the placeholder for preview or deployment.

   ```sh
   npm run link:app
   ```

   Sign into your Shopify account in the browser when prompted, select your organization, choose to create a new app named Checkout Countdown Timer, and let the CLI write its app configuration. If you already created this assignment's app in the Dev Dashboard, select that app instead; do not link a production app.

3. Start the development preview and select the Plus development store:

   ```sh
   npm run dev
   ```

   Complete the app installation if prompted. Leave the terminal running. Press `p` to open the Dev Console, then use the extension preview link.

4. In the development store admin, go to **Settings → Checkout → Customize** (or Customize checkout). On the Checkout page, choose **Add app block**, then **Checkout Countdown Timer**. Place it near the top of the main checkout content. Click Save. If the block does not appear, confirm the app is running, installed, and the store uses a Plus dev plan.

5. Click the new block. Leave **Duration (minutes)** blank for the default 10 minutes, or enter a whole number from 1 to 99. Save. The preview resets when the duration changes.

6. Go to **Settings → Languages**, add **Spanish**, publish it and ensure it is enabled for the active market. Preview the Spanish storefront using the language preview or storefront language selector, add a test product to the cart, then proceed to checkout. Confirm checkout itself displays in Spanish.

7. Test English and Spanish in actual checkout with a test product. Keep your CLI preview running. To test expiry quickly, save a 1-minute duration and reload checkout. Restore blank or 10 minutes after the demo. No real payment is necessary.

## Implementation

- API version: 2026-10 (Polaris web components and Preact).
- Target: `purchase.checkout.block.render` allows merchant-selected placement.
- `src/Checkout.jsx` renders native Polaris components (a non-live countdown panel and an information banner on expiry) and handles the timer lifecycle.
- `src/timer.js` contains the duration validation, deadline math and MM:SS formatter.
- `locales/en.default.json` and `locales/es.json` contain the exact buyer-facing messages. Shopify's `i18n.translate` selects the locale and interpolates `{{time}}`.
- `shopify.extension.toml` defines the target and number field for duration. Missing or invalid values safely fall back to 10 minutes.
- A fresh mount starts a new countdown. We deliberately don't store the timer in local storage, cart data or a backend because the assignment requires a fresh timer on page refresh.
- Instead of subtracting one per callback, the clock computes the remaining whole seconds from a fixed deadline. This corrects drift from delayed callbacks and background tabs. The interval stops at zero and is cleaned up on unmount.
- The extension never intercepts checkout progress, requests network access, reads customer data, or changes order/payment state. Expiry is purely informational.

## Acceptance test checklist

| Scenario | Expected result |
|---|---|
| Default duration, English | Starts at 10:00 and shows “Complete your order in 10:00”; continues downward |
| Spanish | Shows “Completa tu pedido en 10:00” when checkout locale is Spanish |
| Refresh after a few seconds | Starts again at configured duration |
| Merchant changes duration to 1 | Preview / new checkout starts at 01:00 |
| Timer reaches zero | Correct localized expired message; no negative values; checkout remains available |
| Empty duration | Defaults to 10 minutes |
| Mobile layout | Banner fits and text wraps within checkout |
| Background tab | Remaining time reflects elapsed time, not number of callbacks |

Run automated tests with `npm test`. Run the Shopify CLI compile check with `npm run build`. These commands were checked locally; live checkout verification is a separate step and requires your own linked development store.

## What I'd improve with more time

- Add automated component/integration tests with mock Shopify settings and translations, including interval cleanup and expiry in both languages.
- Verify one-page, three-page, mobile and supported accelerated checkout contexts, with particular attention to screen-reader behavior and focus.
- Add a checkout-specific product/offer policy if the timer ever represents genuine inventory or offer expiry; do not present a client-only timer as a guaranteed reservation.

## Submission

- Create a new GitHub repository (for example, `shopify-checkout-countdown`) and push the project source, README and package lock.
- Do not commit `node_modules`, `.shopify`, build output, environment files, credentials or secrets. Review `git status` and configuration before pushing.
- Record a 2–3 minute video with actual development checkout: English, refresh, Spanish, configurable duration and expired state. The checklist above serves as the recording plan.
- After the demo, restore duration to 10 minutes.

Deploy only if needed after testing: `npm run deploy` creates/releases an app version; confirm the app is the new assignment app, not a live production app.

## References

- https://shopify.dev/docs/apps/build/checkout/start-building
- https://shopify.dev/docs/apps/build/stores/development-stores
- https://shopify.dev/docs/apps/build/checkout/localized-checkout-ui-extensions/localize?extension=polaris
- https://shopify.dev/docs/api/checkout-ui-extensions/latest/target-apis/platform-apis/settings-api
- https://shopify.dev/docs/apps/build/checkout/test-checkout-ui-extensions
