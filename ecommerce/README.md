# Commerce Studio

A React, Node.js, and MongoDB ecommerce project inspired by the referenced ecommerce examples, without copying or modifying those repositories.

## Features

- Product browsing with category, price, rating, availability, and search filters
- Cart management with quantity updates
- User authentication with JWT
- Checkout with address and simulated payment integration
- MongoDB models for users, products, carts, and orders
- Responsive ecommerce storefront UI

## Run Locally

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

`npm run dev` or `npm start` opens the React ecommerce website in your browser.

To run the full backend with MongoDB:

```bash
copy server\.env.example server\.env
npm run seed
npm run dev:full
```

## Notes

The payment endpoint is intentionally a demo integration. Replace it with Razorpay, Stripe, or another gateway when you have real keys.
