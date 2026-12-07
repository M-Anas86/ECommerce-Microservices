import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components';
import { seller, userId } from './utils/auth';
import { api, clearApiSession } from './api';
import {
  Home,
  ProductDetail,
  Login,
  Register,
  Cart,
  Orders,
  SellerHome,
  SellerProducts,
  SellerOrders,
} from './pages';

function Guard({ user, children, onlySeller = false, onlyBuyer = false }) {
  if (!user) return <Navigate to="/login" replace />;
  if (onlySeller && !seller(user)) return <Navigate to="/" replace />;
  if (onlyBuyer && seller(user)) return <Navigate to="/seller" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  });
  const [count, setCount] = useState(0);

  const refresh = async () => {
    if (!user || seller(user)) {
      setCount(0);
      return;
    }
    try {
      const c = await api.cart(userId(user));
      setCount((c || []).reduce((n, i) => n + Number(i.quantity || 1), 0));
    } catch {
      setCount(0);
    }
  };

  useEffect(() => {
    refresh();
  }, [user]);

  useEffect(() => {
    window.addEventListener('cart-updated', refresh);
    return () => window.removeEventListener('cart-updated', refresh);
  }, [user]);

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    clearApiSession();
    setUser(null);
    setCount(0);
  };

  return (
    <>
      <Navbar user={user} count={count} logout={logout} />
      <Routes>
        <Route
          path="/"
          element={seller(user) ? <Navigate to="/seller" replace /> : <Home user={user} />}
        />
        <Route
          path="/product/:id"
          element={
            seller(user) ? <Navigate to="/seller" replace /> : <ProductDetail user={user} />
          }
        />
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to={seller(user) ? '/seller' : '/'} replace />
            ) : (
              <Login onLogin={setUser} />
            )
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to={seller(user) ? '/seller' : '/'} replace />
            ) : (
              <Register onLogin={setUser} />
            )
          }
        />
        <Route
          path="/cart"
          element={
            <Guard user={user} onlyBuyer>
              <Cart user={user} refresh={refresh} />
            </Guard>
          }
        />
        <Route
          path="/orders"
          element={
            <Guard user={user} onlyBuyer>
              <Orders user={user} />
            </Guard>
          }
        />
        <Route
          path="/seller"
          element={
            <Guard user={user} onlySeller>
              <SellerHome user={user} />
            </Guard>
          }
        />
        <Route
          path="/seller/products"
          element={
            <Guard user={user} onlySeller>
              <SellerProducts user={user} />
            </Guard>
          }
        />
        <Route
          path="/seller/orders"
          element={
            <Guard user={user} onlySeller>
              <SellerOrders user={user} />
            </Guard>
          }
        />
        <Route path="*" element={<Navigate to={seller(user) ? '/seller' : '/'} replace />} />
      </Routes>
      <footer>
        <b>
          marketly<span>.</span>
        </b>
        <p>A simpler way to discover and shop.</p>
        <small>© {new Date().getFullYear()} Marketly</small>
      </footer>
    </>
  );
}
