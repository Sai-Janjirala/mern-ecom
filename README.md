# SHOPVIBE — MERN Tech Ecommerce

A full-stack tech ecommerce storefront built with the MERN stack. It includes JWT authentication, a product catalog with search and filters, guest cart with merge-on-login, wishlist, Indian rupee pricing, address management, promo codes, multiple shipping and payment options, order tracking, and an admin studio for products and orders.

## Highlights

- Tech-focused, fully responsive UI (mobile, tablet, desktop)
- All prices in Indian Rupees (₹, `en-IN` formatting)
- Smooth login-to-purchase flow:
  - Guests can add items to bag and wishlist
  - Guest bag merges automatically after sign in / sign up
  - Buy Now redirects guests through sign in and straight to checkout
  - Delivery address, shipping speed, promo code, and payment method on one checkout page
  - Order confirmation page and order history
- Search, category filters, sorting, in-stock filter, and related products
- Admin Studio (admin role only): add/edit/delete products and update order status
- Demo data seeding with 12 tech products, demo user, address, and order

## Demo Account

```
Email:    demo@shopvibe.com
Password: Demo@123
Role:     admin
```

Promo codes: `VIBE10` (10% off), `TECH15` / `GENZ15` (15% off)

## Tech Stack

### Frontend
- React 19 + Vite
- React Router 7
- Axios
- Tailwind CSS 4
- Lucide icons

### Backend
- Node.js + Express 5
- MongoDB + Mongoose
- JWT + bcryptjs
- mongodb-memory-server (automatic local persistent fallback if `MONGO_URI` is unavailable)

## Project Structure

```bash
MERN ecommerce/
├── backend/
│   ├── config/          # DB connection with local persistent fallback
│   ├── controllers/     # auth, products, cart, address, orders
│   ├── data/            # seed data (tech products, demo account)
│   ├── middleware/      # admin JWT guard
│   ├── models/          # User, Product, Cart, Address, Order
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── admin/       # ProductList, Add/EditProduct, OrdersAdmin
│   │   ├── api/         # axios instance with JWT interceptor
│   │   ├── components/  # Navbar, CartDrawer, ProductCard, Footer
│   │   ├── context/     # StoreContext (auth, guest cart, wishlist, toasts)
│   │   ├── pages/       # Home, ProductDetails, Cart, Checkout, Orders...
│   │   ├── utils/       # INR currency formatting + shipping constants
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## API Endpoints

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/google`
- `GET  /api/auth/me`

### Products
- `GET    /api/products` (search, category, sort, inStock, featured)
- `GET    /api/products/:id`
- `POST   /api/products` (admin)
- `PUT    /api/products/:id` (admin)
- `DELETE /api/products/:id` (admin)

### Cart
- `POST /api/cart/add`
- `POST /api/cart/merge`
- `GET  /api/cart/:userId`
- `POST /api/cart/update`
- `POST /api/cart/remove`

### Address
- `POST   /api/address/add`
- `GET    /api/address/:userId`
- `PUT    /api/address/:id`
- `DELETE /api/address/:id`

### Orders
- `POST  /api/order/place`
- `GET   /api/order/user/:userId`
- `GET   /api/order/:id`
- `GET   /api/order` (admin)
- `PATCH /api/order/:id/status` (admin)

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Sai-Janjirala/mern-ecom.git
cd mern-ecom
```

### 2. Setup backend

```bash
cd backend
npm install
```

Create `backend/.env` (optional if you want to use the built-in local MongoDB fallback):

```bash
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

Start the backend:

```bash
npm start
```

Backend runs on `http://localhost:5001`. If `MONGO_URI` is not set or unreachable, a local persistent MongoDB instance is started automatically inside `backend/.mongo-data`.

### 3. Setup frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

For production builds, set `VITE_API_URL` to your deployed backend URL (e.g. `https://your-api.example.com/api`) and run `npm run build`.

## How It Works

1. Browse products on the home page, search, filter by category, and sort.
2. Open a product to choose configuration and quantity, then Add to Bag or Buy Now.
3. Guests can browse and build a bag; it merges into their account on sign in/sign up.
4. Sign in (or use the demo account) and proceed to checkout.
5. Select or add a delivery address, choose shipping speed and payment method, apply a promo code, and place the order.
6. View the order confirmation and order history; stock is updated automatically.
7. Admins can manage inventory and fulfillment in the Admin Studio.

## Environment Variables

Backend:
- `MONGO_URI` — MongoDB connection string (optional thanks to local fallback)
- `JWT_SECRET` — secret used to sign JWT tokens
- `GOOGLE_CLIENT_ID` — optional, for Google Sign-In token audience verification

Frontend:
- `VITE_API_URL` — backend API base URL (defaults to `/api` proxy)
- `VITE_GOOGLE_CLIENT_ID` — optional, enables Google Sign-In button
