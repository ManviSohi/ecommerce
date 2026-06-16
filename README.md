# ShopEasy - Basic E-Commerce Site

Full-stack e-commerce app: Express.js + SQLite backend, vanilla HTML/CSS/JS frontend.

## Requirements
- Node.js v22.5+ (uses built-in `node:sqlite`, no native build tools needed)

## Setup
```bash
npm install
npm run seed     # populate sample products
npm start        # http://localhost:3000
```

## Features
- **Product listings** with search & category filter (`/index.html`)
- **Product details page** (`/product.html?id=...`)
- **Shopping cart** stored in localStorage (`/cart.html`)
- **Checkout / order processing** — creates order, decrements stock, requires login (`/checkout.html`)
- **User registration & login** with bcrypt + JWT cookie auth (`/register.html`, `/login.html`)
- **Order history** (`/orders.html`)

## Structure
```
config/db.js         SQLite schema (users, products, orders, order_items)
config/seed.js        Seeds 8 sample products
middleware/auth.js     JWT auth middleware (cookie-based)
routes/auth.js        register/login/logout/me
routes/products.js     list/search/filter/detail/categories
routes/orders.js       checkout + order history (transactional, stock-checked)
public/                Frontend: index, product, cart, checkout, orders, login, register
server.js              Express app entrypoint
```

## API Overview
- `GET /api/products?search=&category=` — list products
- `GET /api/products/:id` — product detail
- `GET /api/products/categories` — distinct categories
- `POST /api/auth/register` `{name,email,password}`
- `POST /api/auth/login` `{email,password}`
- `POST /api/auth/logout`
- `GET /api/auth/me` — current user (requires cookie)
- `POST /api/orders` `{items:[{productId,quantity}], shippingAddress}` — place order (auth required)
- `GET /api/orders` — order history (auth required)
- `GET /api/orders/:id` — single order (auth required)

## Notes
- JWT stored in httpOnly cookie. Set `JWT_SECRET` env var in production.
- SQLite DB file `data.db` is created automatically on first run.
