# Marketly — E-Commerce Microservices Frontend

React + Vite frontend with isolated Buyer and Seller experiences.

## Run
1. Open the `ecommerce-frontend` folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to your API Gateway URL (default `http://localhost:8000`).
4. Run `npm run dev`; create a production build with `npm run build`.

If no backend server is reachable, the app automatically falls back to browser `localStorage` so registration, login, shopping, checkout, and seller product/order management work out of the box.

## Account Isolation
- Users can register separately as a **Buyer** or a **Seller**, each opening a brand-new isolated account.
- **Buyers** can browse products, view product details, manage only their own cart, and view only their own orders.
- **Sellers** can access only the seller workspace (`/seller`, `/seller/products`, `/seller/orders`) to manage only their own products and view only order items belonging to their own store.
- Frontend route guards prevent cross-role navigation; always enforce matching authorization checks in your backend services too.

## API routes supported
- `POST /api/users/register`, `POST /api/users/login`
- `GET /api/products`, `GET /api/products/{id}`
- `GET /api/products/seller/{sellerId}`, `POST /api/products`, `PUT /api/products/{id}`, `DELETE /api/products/{id}`
- `GET /api/cart/{userId}`, `POST /api/cart/{userId}/items`, `PUT /api/cart/{userId}/items/{productId}`, `DELETE /api/cart/{userId}/items/{productId}`, `DELETE /api/cart/{userId}`
- `POST /api/orders/checkout/{userId}`, `GET /api/orders/user/{userId}`
- `GET /api/orders/seller/{sellerId}`, `PUT /api/orders/{orderId}/status`
