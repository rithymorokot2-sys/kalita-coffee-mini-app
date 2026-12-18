# KALITA COFFEE — Telegram Mini App starter

A Khmer-first coffee ordering storefront with a cream & coffee visual theme.

## Included
- Responsive customer menu and search
- Categories and sample drinks
- Product options: size, sugar, ice, quantity
- Shopping cart and checkout form
- Telegram WebApp SDK initialization
- Sends order JSON to the Telegram bot via `Telegram.WebApp.sendData()` when opened inside Telegram
- Demo fallback logs the order in the browser console

## Run locally
1. Install Node.js 20+
2. In this folder run `npm install`
3. Run `npm run dev`
4. Open the local Vite URL shown in the terminal

## Before going live
This is a front-end starter, not a fully deployed ordering system. To receive and persist orders:
1. Create a Telegram bot with BotFather and configure its Mini App URL.
2. Host this app over HTTPS.
3. Implement a secure backend webhook that receives Telegram `web_app_data`.
4. Validate Telegram `initData` on the server before trusting user identity or order details.
5. Store products, prices, inventory and orders in a database. Never trust client-submitted prices.
6. Add real shop details, menu photos, delivery zones, payment flow and order-status notifications.
7. Configure the bot's menu button or Main Mini App in BotFather.

## Sample menu
Prices and drinks are placeholders. Replace them in `src/main.jsx` before launch.
