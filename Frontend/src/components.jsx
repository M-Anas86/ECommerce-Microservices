import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  LogOut,
  UserRound,
  Image as ImageIcon,
  Plus,
} from 'lucide-react';
import { displayName, seller } from './utils/auth';
import { normalizeImageUrl, productImage } from './utils/image';

export function ProductImage({ src, alt = '', fallback = null, className = '', onStatus }) {
  const [failed, setFailed] = useState(false);
  const cleanSrc = normalizeImageUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [cleanSrc]);

  if (!cleanSrc || failed) {
    return fallback;
  }

  return (
    <img
      src={cleanSrc}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onLoad={() => onStatus?.('loaded')}
      onError={() => {
        setFailed(true);
        onStatus?.('error');
      }}
    />
  );
}

export function Navbar({ user, logout, count }) {
  const isSeller = seller(user);

  return (
    <header className="header">
      <div className="nav">
        <Link to={isSeller ? '/seller' : '/'} className="brand">
          <span className="brand-icon">
            <ShoppingBag size={19} />
          </span>
          marketly<span>.</span>
        </Link>

        <nav>
          {user ? (
            isSeller ? (
              <>
                <NavLink to="/seller" end>
                  Overview
                </NavLink>
                <NavLink to="/seller/products">Products</NavLink>
                <NavLink to="/seller/orders">Orders</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/" end>
                  Discover
                </NavLink>
                <NavLink to="/orders">My orders</NavLink>
                <NavLink to="/cart">
                  <ShoppingCart size={16} /> Cart <i>{count}</i>
                </NavLink>
              </>
            )
          ) : (
            <NavLink to="/" end>
              Discover
            </NavLink>
          )}
        </nav>

        <div className="navright">
          {user ? (
            <>
              <span className="role-pill">{isSeller ? 'Seller' : 'Buyer'}</span>
              <span className="hello">
                <UserRound size={15} /> Hi, {displayName(user)}
              </span>
              <button className="btn ghost small" onClick={logout}>
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link className="btn primary small" to="/register">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function ProductCard({ p, onAdd, busy }) {
  const img = productImage(p);
  const hasStock = p.stock !== null && p.stock !== undefined;
  const stock = hasStock ? Number(p.stock) : null;
  const inStock = hasStock ? stock > 0 : true;

  return (
    <article className="product">
      <Link to={`/product/${p.id}`} className="product-img">
        <ProductImage
          src={img}
          alt={p.name}
          fallback={
            <div className="placeholder" style={{ display: 'grid' }}>
              <ImageIcon size={30} />
              <small>Product image</small>
            </div>
          }
        />
        <span className={inStock ? 'stock' : 'stock out'}>
          {inStock ? 'In stock' : 'Sold out'}
        </span>
      </Link>

      <div className="product-info">
        <small className="category">{p.category || 'Featured'}</small>
        <Link to={`/product/${p.id}`}>
          <h3>{p.name || 'Product'}</h3>
        </Link>
        <p>{p.description || 'A great find for your everyday needs.'}</p>

        <div className="product-foot">
          <div>
            <b>{money(p.price)}</b>
            <small>{!hasStock ? 'Available' : inStock ? `${stock} available` : 'Unavailable'}</small>
          </div>
          <button
            className="add"
            title={inStock ? 'Add to cart' : 'Out of stock'}
            disabled={!inStock || busy}
            onClick={() => onAdd(p)}
          >
            {busy ? '…' : <Plus size={19} />}
          </button>
        </div>
      </div>
    </article>
  );
}

export function Loader({ children = 'Loading...' }) {
  return (
    <div className="loader">
      <span className="spin" />
      {children}
    </div>
  );
}

export function Empty({ title, message, action }) {
  return (
    <div className="empty">
      <span>✦</span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action ? <div className="empty-action">{action}</div> : null}
    </div>
  );
}

export const money = n =>
  Number(n || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });
