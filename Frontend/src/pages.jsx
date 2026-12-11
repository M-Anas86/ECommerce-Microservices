import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Truck,
  Headphones,
  ArrowRight,
  ArrowLeft,
  Package,
  Boxes,
  IndianRupee,
  RefreshCw,
  ShoppingBag,
  Plus,
  Pencil,
  Trash2,
  Image as ImageIcon,
  ClipboardList,
} from "lucide-react";
import { api } from "./api";
import { seller, userId, displayName } from "./utils/auth";
import { ProductCard, ProductImage, Loader, Empty, money } from "./components";
import { normalizeImageUrl, productImage } from "./utils/image";

function extractSession(r) {
  const raw = r?.user ?? r?.data?.user ?? r?.data ?? r;
  const token =
    r?.token ?? r?.accessToken ?? r?.data?.token ?? r?.data?.accessToken;
  const normalized = raw?.user ?? raw;
  return { user: normalized, token };
}

function saveSession(r, onLogin) {
  const { user: normalized, token } = extractSession(r);
  if (!normalized || typeof normalized !== "object" || !userId(normalized)) {
    throw new Error("Response did not contain a valid user.");
  }
  if (token) localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(normalized));
  onLogin(normalized);
  return normalized;
}

export function Home({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [busy, setBusy] = useState(null);
  const [notice, setNotice] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    api
      .products()
      .then((d) => setItems(d || []))
      .catch((e) =>
        setError(
          e.response?.data?.message ||
            "Could not load products. Check your API Gateway.",
        ),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const cats = useMemo(
    () => ["All", ...new Set(items.map((x) => x.category).filter(Boolean))],
    [items],
  );

  const filtered = items.filter(
    (p) =>
      (cat === "All" || p.category === cat) &&
      `${p.name} ${p.description || ""} ${p.category || ""}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  const add = async (p) => {
    if (!user) {
      setNotice("Please log in to add products to your cart.");
      return;
    }
    if (!userId(user)) {
      setNotice("Your login response is missing a user ID.");
      return;
    }
    try {
      setBusy(p.id);
      await api.add(userId(user), p.id, 1);
      setNotice(`${p.name} added to cart.`);
      window.dispatchEvent(new Event("cart-updated"));
    } catch (e) {
      setNotice(e.response?.data?.message || "Could not add this product.");
    } finally {
      setBusy(null);
      setTimeout(() => setNotice(""), 3000);
    }
  };

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">✦ THE EVERYDAY MARKETPLACE</div>
          <h1>
            Find your next
            <br />
            <em>favourite thing.</em>
          </h1>
          <p>
            Good products. Great prices. A smoother way to shop for the things
            you love.
          </p>
          <a href="#catalog" className="btn light">
            Explore collection <ArrowRight size={16} />
          </a>
          <div className="proof">
            <span>
              <ShieldCheck /> Secure experience
            </span>
            <span>
              <Truck /> Easy ordering
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit" />
          <div className="art-back">
            <small>YOUR DAILY</small>
            <b>UPGRADE</b>
            <div className="bars">
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className="art-front">
            <span>✳</span>
            <small>CURATED FOR YOU</small>
            <b>
              Little things.
              <br />
              Big joy.
            </b>
            <footer>
              MARKETLY <i>✦ 2026</i>
            </footer>
          </div>
          <label>✦ Fresh finds</label>
        </div>
      </section>

      <div className="benefits">
        <div>
          <ShieldCheck />
          <b>Safe & secure</b>
        </div>
        <div>
          <Truck />
          <b>Simple ordering</b>
        </div>
        <div>
          <Headphones />
          <b>Here to help</b>
        </div>
      </div>

      <main className="container catalog" id="catalog">
        <div className="section-head">
          <div>
            <small className="kicker">THE COLLECTION</small>
            <h2>Shop the latest</h2>
            <p>Thoughtful picks, ready to make your day.</p>
          </div>
          <span>{items.length} products</span>
        </div>

        <div className="toolbar">
          <div className="search">
            <Search />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter">
            <SlidersHorizontal />
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              {cats.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {notice && <div className="notice">{notice}</div>}

        {loading ? (
          <Loader>Finding good things...</Loader>
        ) : error ? (
          <div className="error">
            {error}
            <button className="btn outline" onClick={load}>
              Try again
            </button>
          </div>
        ) : filtered.length ? (
          <div className="grid">
            {filtered.map((p) => (
              <ProductCard key={p.id} p={p} onAdd={add} busy={busy === p.id} />
            ))}
          </div>
        ) : (
          <Empty
            title="No products found"
            message="Try another search or category."
          />
        )}
      </main>
    </>
  );
}

export function ProductDetail({ user }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .product(id)
      .then((p) => {
        setProduct(p);
        setQty(1);
      })
      .catch((e) => setError(e.response?.data?.message || "Product not found."))
      .finally(() => setLoading(false));
  }, [id]);

  const addToCart = async () => {
    if (!user) {
      setNotice("Please log in to add this product to your cart.");
      return;
    }
    try {
      setBusy(true);
      await api.add(userId(user), product.id, qty);
      setNotice(`${qty} × ${product.name} added to your cart.`);
      window.dispatchEvent(new Event("cart-updated"));
    } catch (e) {
      setNotice(e.response?.data?.message || "Could not add product to cart.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader>Loading product...</Loader>;
  if (error || !product) {
    return (
      <main className="container inner">
        <Link to="/" className="back-link">
          <ArrowLeft size={15} /> Back to products
        </Link>
        <Empty
          title="Product unavailable"
          message={error || "This product could not be found."}
        />
      </main>
    );
  }

  const img = productImage(product);
  const hasStock = product.stock !== null && product.stock !== undefined;
  const stock = hasStock ? Number(product.stock) : null;
  const inStock = hasStock ? stock > 0 : true;
  const maxQty = hasStock ? stock : 99;

  return (
    <main className="container inner">
      <Link to="/" className="back-link">
        <ArrowLeft size={15} /> Back to products
      </Link>

      <div className="detail-card">
        <div className="detail-img">
          <ProductImage
            src={img}
            alt={product.name}
            fallback={
              <div className="placeholder" style={{ display: "grid" }}>
                <ImageIcon size={44} />
                <small>Product image</small>
              </div>
            }
          />
          <span className={inStock ? "stock" : "stock out"}>
            {inStock ? "In stock" : "Sold out"}
          </span>
        </div>

        <div className="detail-info">
          <small className="kicker">{product.category || "FEATURED"}</small>
          <h1>{product.name}</h1>
          {product.sellerName ? (
            <div className="seller-by">Sold by {product.sellerName}</div>
          ) : null}
          <div className="detail-price">{money(product.price)}</div>
          <p className="detail-desc">
            {product.description || "Thoughtfully crafted for everyday use."}
          </p>

          <div className="detail-meta">
            <span>
              Availability:{" "}
              <b>
                {!hasStock
                  ? "Available"
                  : inStock
                    ? `${stock} in stock`
                    : "Out of stock"}
              </b>
            </span>
          </div>

          {notice ? <div className="notice">{notice}</div> : null}

          {inStock ? (
            <div className="detail-actions">
              <div className="qty detail-qty">
                <button
                  type="button"
                  disabled={qty <= 1 || busy}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <b>{qty}</b>
                <button
                  type="button"
                  disabled={qty >= maxQty || busy}
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                >
                  +
                </button>
              </div>
              {user ? (
                <button
                  className="btn primary"
                  disabled={busy}
                  onClick={addToCart}
                >
                  {busy ? "Adding..." : "Add to cart"}
                </button>
              ) : (
                <Link className="btn primary" to="/login">
                  Log in to buy <ArrowRight size={15} />
                </Link>
              )}
            </div>
          ) : (
            <button className="btn ghost" disabled>
              Currently unavailable
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

export function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api.login(form);
      const u = saveSession(r, onLogin);
      nav(seller(u) ? "/seller" : "/");
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Good to see you again."
      subtitle="Your next great find is just around the corner."
    >
      <form className="authform" onSubmit={submit}>
        <small className="kicker">WELCOME BACK</small>
        <h1>Log in to your account</h1>
        <p>Enter your details to continue.</p>
        {error && <div className="error">{error}</div>}
        <label>
          Email address
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Your password"
          />
        </label>
        <button className="btn primary wide" disabled={busy}>
          {busy ? (
            "Signing in..."
          ) : (
            <>
              Log in <ArrowRight size={16} />
            </>
          )}
        </button>
        <div className="switch">
          New to Marketly? <Link to="/register">Create an account</Link>
        </div>
      </form>
    </AuthShell>
  );
}

export function Register({ onLogin }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "BUYER",
  });
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await api.register(form);
      try {
        const u = saveSession(res, onLogin);
        nav(seller(u) ? "/seller" : "/");
        return;
      } catch {
        // Backend register didn't return a session; try logging in automatically
        try {
          const loginRes = await api.login({
            email: form.email,
            password: form.password,
          });
          const u = saveSession(loginRes, onLogin);
          nav(seller(u) ? "/seller" : "/");
          return;
        } catch {
          setOk("Account created. You can now log in.");
          setTimeout(() => nav("/login"), 1000);
        }
      }
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Make room for good finds."
      subtitle="Create a separate Buyer or Seller account with its own private workspace."
    >
      <form className="authform" onSubmit={submit}>
        <small className="kicker">JOIN THE MARKETPLACE</small>
        <h1>Create your account</h1>
        <p>Every new account starts fresh and keeps your data private.</p>
        {error && <div className="error">{error}</div>}
        {ok && <div className="success">{ok}</div>}
        <label>
          Full name
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
          />
        </label>
        <label>
          Email address
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            minLength="6"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="At least 6 characters"
          />
        </label>
        <label>
          Account type
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="BUYER">Buyer — I want to shop</option>
            <option value="SELLER">Seller — I want to sell</option>
          </select>
        </label>
        <button className="btn primary wide" disabled={busy}>
          {busy ? (
            "Creating account..."
          ) : (
            <>
              Create account <ArrowRight size={16} />
            </>
          )}
        </button>
        <div className="switch">
          Already registered? <Link to="/login">Log in</Link>
        </div>
      </form>
    </AuthShell>
  );
}

function AuthShell({ title, subtitle, children }) {
  return (
    <main className="auth">
      <aside>
        <div className="authbrand">
          <ShoppingBag /> marketly.
        </div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </aside>
      <section>{children}</section>
    </main>
  );
}

export function Cart({ user, refresh }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const nav = useNavigate();
  const id = userId(user);

  const load = () =>
    api
      .cart(id)
      .then((d) => setItems(d || []))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load cart"),
      )
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, [id]);

  const change = async (i, q) => {
    try {
      setBusy(true);
      setError("");
      if (q < 1) await api.remove(id, i.id);
      else await api.update(id, i.id, q);
      await load();
      refresh();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update cart");
    } finally {
      setBusy(false);
    }
  };

  const total = items.reduce(
    (s, i) => s + Number(i.price || 0) * Number(i.quantity || 1),
    0,
  );

  const checkout = async () => {
    if (!address.trim()) {
      setError("Enter your delivery address.");
      return;
    }
    try {
      setBusy(true);
      setError("");
      await api.checkout(id, address, paymentMethod);
      await api.clear(id).catch(() => {});
      refresh();
      nav("/orders", { state: { placed: true } });
    } catch (e) {
      setError(e.response?.data?.message || "Checkout failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <main className="container inner">
      <small className="kicker">YOUR BAG</small>
      <h1>Shopping cart</h1>
      <p className="lead">Review your picks before checking out.</p>
      {error && <div className="error">{error}</div>}
      {!items.length ? (
        <Empty
          title="Your cart is waiting"
          message="Discover something you love and add it here."
          action={
            <Link to="/" className="btn primary small">
              Browse products
            </Link>
          }
        />
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((i) => (
              <div className="cart-row" key={i.id}>
                <Link to={`/product/${i.id}`} className="cart-thumb">
                  <ProductImage
                    src={productImage(i)}
                    alt={i.name}
                    fallback={<ShoppingBag />}
                  />
                </Link>
                <div className="cart-name">
                  <Link to={`/product/${i.id}`}>
                    <b>{i.name}</b>
                  </Link>
                  <small>{money(i.price)}</small>
                </div>
                <div className="qty">
                  <button
                    disabled={busy}
                    onClick={() => change(i, Number(i.quantity) - 1)}
                  >
                    −
                  </button>
                  <b>{i.quantity}</b>
                  <button
                    disabled={busy}
                    onClick={() => change(i, Number(i.quantity) + 1)}
                  >
                    +
                  </button>
                </div>
                <strong>
                  {money(Number(i.price || 0) * Number(i.quantity || 1))}
                </strong>
                <button
                  className="remove"
                  disabled={busy}
                  onClick={() => change(i, 0)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <aside className="summary">
            <h3>Order summary</h3>
            <div>
              <span>Subtotal</span>
              <b>{money(total)}</b>
            </div>
            <div>
              <span>Delivery</span>
              <small>Free standard shipping</small>
            </div>
            <hr />
            <div className="total">
              <b>Total</b>
              <strong>{money(total)}</strong>
            </div>
            <label>
              Payment method
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="Cash on Delivery">Cash on Delivery</option>
                <option value="UPI">UPI</option>
                <option value="Card">Debit / Credit Card</option>
              </select>
            </label>
            <label>
              Delivery address
              <textarea
                rows="3"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House no., street, city, PIN code..."
              />
            </label>
            <button
              className="btn primary wide"
              disabled={busy}
              onClick={checkout}
            >
              {busy ? (
                "Placing order..."
              ) : (
                <>
                  Place order <ArrowRight size={16} />
                </>
              )}
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export function Orders({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loc = useLocation();

  useEffect(() => {
    api
      .orders(userId(user))
      .then((d) => setOrders(d || []))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load orders"),
      )
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <Loader />;

  return (
    <main className="container inner">
      <small className="kicker">ORDER HISTORY</small>
      <h1>Your orders</h1>
      <p className="lead">All your purchases in one place.</p>
      {loc.state?.placed && (
        <div className="success">Your order has been placed successfully.</div>
      )}
      {error && <div className="error">{error}</div>}
      {!orders.length ? (
        <Empty
          title="No orders yet"
          message="Your first order will show up here."
          action={
            <Link to="/" className="btn primary small">
              Start shopping
            </Link>
          }
        />
      ) : (
        <div className="orders">
          {orders.map((o) => (
            <article key={o.id} className="order-card">
              <div className="order-head">
                <div>
                  <Package />
                  <span>
                    <small>ORDER #{o.id}</small>
                    <b>
                      {o.createdAt
                        ? new Date(o.createdAt).toLocaleDateString()
                        : "Recently placed"}
                    </b>
                  </span>
                </div>
                <div className="order-right">
                  <label
                    className={`status-pill ${String(o.status || "PROCESSING").toLowerCase()}`}
                  >
                    {o.status || "PROCESSING"}
                  </label>
                  <strong>
                    {money(o.totalAmount ?? o.totalPrice ?? o.total)}
                  </strong>
                </div>
              </div>

              {o.items?.length ? (
                <div className="order-items">
                  {o.items.map((item, idx) => (
                    <div key={`${item.productId || idx}`}>
                      <span>
                        {item.name || item.productName} × {item.quantity || 1}
                      </span>
                      <b>
                        {money(
                          Number(item.price || 0) * Number(item.quantity || 1),
                        )}
                      </b>
                    </div>
                  ))}
                </div>
              ) : null}

              {(o.shippingAddress || o.paymentMethod) && (
                <div className="order-meta">
                  {o.paymentMethod ? (
                    <span>Payment: {o.paymentMethod}</span>
                  ) : null}
                  {o.shippingAddress ? (
                    <span>Deliver to: {o.shippingAddress}</span>
                  ) : null}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export function SellerHome({ user }) {
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([api.sellerProducts(user), api.sellerOrders(user)])
      .then(([p, o]) => {
        setItems(p || []);
        setOrders(o || []);
      })
      .catch((e) =>
        setError(
          e.response?.data?.message || "Could not load seller workspace",
        ),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [user]);

  const stock = items.reduce((s, p) => s + Number(p.stock || 0), 0);
  const revenue = orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);

  return (
    <main className="seller-page">
      <div className="seller-banner">
        <div>
          <small>SELLER WORKSPACE</small>
          <h1>Welcome back, {displayName(user)}.</h1>
          <p>Only your products and orders for your store are shown here.</p>
        </div>
        <div className="banner-actions">
          <Link to="/seller/products?new=1" className="btn light small">
            <Plus size={15} /> Add product
          </Link>
          <button className="btn glass" onClick={load}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <div className="container seller-content">
        <div className="stats">
          <div>
            <Package />
            <small>My products</small>
            <b>{loading ? "—" : items.length}</b>
            <span>Listed in your store</span>
          </div>
          <div>
            <Boxes />
            <small>Units in stock</small>
            <b>{loading ? "—" : stock}</b>
            <span>Available quantity</span>
          </div>
          <div>
            <IndianRupee />
            <small>Orders & revenue</small>
            <b>{loading ? "—" : `${orders.length} (${money(revenue)})`}</b>
            <span>From your own sales</span>
          </div>
        </div>

        <section className="panel">
          <header>
            <div>
              <h2>Your products</h2>
              <p>
                Manage inventory belonging exclusively to your seller account.
              </p>
            </div>
            <Link to="/seller/products">Manage products ↗</Link>
          </header>
          {loading ? (
            <Loader />
          ) : error ? (
            <div className="error">{error}</div>
          ) : !items.length ? (
            <Empty
              title="No products yet"
              message="Add your first product so buyers can discover and order from your store."
              action={
                <Link to="/seller/products?new=1" className="btn primary small">
                  <Plus size={15} /> Add your first product
                </Link>
              }
            />
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.slice(0, 5).map((p) => (
                    <tr key={p.id}>
                      <td>
                        <b>{p.name}</b>
                        <small>ID #{p.id}</small>
                      </td>
                      <td>{p.category || "General"}</td>
                      <td>{money(p.price)}</td>
                      <td>{p.stock ?? "—"}</td>
                      <td>
                        <label
                          className={
                            Number(p.stock) > 0 ? "available" : "unavailable"
                          }
                        >
                          {Number(p.stock) > 0 ? "In stock" : "Out of stock"}
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel" style={{ marginTop: 18 }}>
          <header>
            <div>
              <h2>Recent orders</h2>
              <p>Orders containing items from your store.</p>
            </div>
            <Link to="/seller/orders">View all orders ↗</Link>
          </header>
          {loading ? (
            <Loader />
          ) : !orders.length ? (
            <Empty
              title="No orders yet"
              message="When buyers order your products, their order items will appear here."
            />
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Items</th>
                    <th>Your Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o.id}>
                      <td>
                        <b>#{o.id}</b>
                        <small>
                          {o.createdAt
                            ? new Date(o.createdAt).toLocaleDateString()
                            : "Recent"}
                        </small>
                      </td>
                      <td>
                        {(o.items || [])
                          .map((i) => `${i.name} × ${i.quantity}`)
                          .join(", ")}
                      </td>
                      <td>{money(o.totalAmount)}</td>
                      <td>
                        <label className="available">
                          {o.status || "PROCESSING"}
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

const EMPTY_FORM = {
  name: "",
  category: "General",
  price: "",
  stock: "",
  imageUrl: "",
  description: "",
};

export function SellerProducts({ user }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(searchParams.get("new") === "1");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [imgStatus, setImgStatus] = useState("idle");

  const load = () => {
    setLoading(true);
    setError("");
    api
      .sellerProducts(user)
      .then((d) => setItems(d || []))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load products"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [user]);

  const startAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImgStatus("idle");
    setShowForm(true);
    setError("");
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      category: p.category || "General",
      price: String(p.price ?? ""),
      stock: String(p.stock ?? ""),
      imageUrl: productImage(p),
      description: p.description || "",
    });
    setImgStatus("idle");
    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImgStatus("idle");
    if (searchParams.get("new")) setSearchParams({});
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }
    if (Number(form.price) < 0 || Number(form.stock) < 0) {
      setError("Price and stock must be 0 or greater.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const payload = {
        name: form.name.trim(),
        category: form.category.trim() || "General",
        price: Number(form.price),
        stock: Math.floor(Number(form.stock || 0)),
        imageUrl: normalizeImageUrl(form.imageUrl),
        description: form.description.trim(),
      };
      if (editingId) {
        await api.updateProduct(user, editingId, payload);
        setNotice("Product updated.");
      } else {
        await api.createProduct(user, payload);
        setNotice("Product added to your store.");
      }
      closeForm();
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save product.");
    } finally {
      setSaving(false);
      setTimeout(() => setNotice(""), 3000);
    }
  };

  const removeProduct = async (p) => {
    if (!window.confirm(`Delete "${p.name}" from your store?`)) return;
    try {
      setError("");
      await api.deleteProduct(user, p.id);
      setNotice(`${p.name} deleted.`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not delete product.");
    } finally {
      setTimeout(() => setNotice(""), 3000);
    }
  };

  const filtered = items.filter((p) =>
    `${p.name || ""} ${p.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <main className="container inner">
      <small className="kicker">SELLER WORKSPACE</small>
      <div className="inventory-head">
        <div>
          <h1>Your products</h1>
          <p className="lead">
            Add, update, or remove products in your own store.
          </p>
        </div>
        <div className="banner-actions">
          <button className="btn primary" onClick={startAdd}>
            <Plus size={15} /> Add product
          </button>
          <button className="btn outline" onClick={load}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {notice && <div className="notice">{notice}</div>}
      {error && <div className="error">{error}</div>}

      {showForm && (
        <form className="panel product-form" onSubmit={saveProduct}>
          <header>
            <div>
              <h2>{editingId ? "Edit product" : "Add a new product"}</h2>
              <p>Listed products will immediately appear in the marketplace.</p>
            </div>
          </header>
          <div className="form-grid">
            <label>
              Product name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Wireless Headphones"
              />
            </label>
            <label>
              Category
              <input
                list="marketly-categories"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Electronics"
              />
              <datalist id="marketly-categories">
                <option value="Electronics" />
                <option value="Fashion" />
                <option value="Home" />
                <option value="Accessories" />
                <option value="Stationery" />
                <option value="Lifestyle" />
              </datalist>
            </label>
            <label>
              Price (INR)
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="499"
              />
            </label>
            <label>
              Stock quantity
              <input
                type="number"
                min="0"
                step="1"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="10"
              />
            </label>
            <label className="full">
              Image URL (optional)
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) => {
                  setImgStatus("idle");
                  setForm({
                    ...form,
                    imageUrl: normalizeImageUrl(e.target.value),
                  });
                }}
                placeholder="Paste image address (https://... or Google Copy image address)"
              />
              {form.imageUrl ? (
                <div className="img-preview-row">
                  <div className="inv-img">
                    <ProductImage
                      src={form.imageUrl}
                      alt="Preview"
                      onStatus={setImgStatus}
                      fallback={<ImageIcon size={20} />}
                    />
                  </div>
                  <small
                    className={imgStatus === "error" ? "img-warn" : "img-ok"}
                  >
                    {imgStatus === "error"
                      ? "Preview couldn't load. On Google Images, right-click the image and choose 'Copy image address' (not 'Copy link address')."
                      : imgStatus === "loaded"
                        ? "Image loaded and ready."
                        : "Checking image preview..."}
                  </small>
                </div>
              ) : null}
            </label>
            <label className="full">
              Description
              <textarea
                rows="3"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your product..."
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={closeForm}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Create product"}
            </button>
          </div>
        </form>
      )}

      <div className="search inventory-search">
        <Search />
        <input
          placeholder="Search your products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <small>{filtered.length} products</small>
      </div>

      {loading ? (
        <Loader />
      ) : !filtered.length ? (
        <Empty
          title="No products found"
          message={
            items.length
              ? "Try another search term."
              : 'You have not listed any products yet. Click "Add product" to get started.'
          }
        />
      ) : (
        <div className="inventory-list">
          {filtered.map((p) => (
            <article key={p.id}>
              <div className="inv-img">
                <ProductImage
                  src={productImage(p)}
                  alt={p.name}
                  fallback={<Package />}
                />
              </div>
              <div className="inv-name">
                <b>{p.name}</b>
                <small>
                  {p.category || "General"} · ID #{p.id}
                </small>
              </div>
              <strong>{money(p.price)}</strong>
              <label
                className={Number(p.stock) > 0 ? "available" : "unavailable"}
              >
                {p.stock ?? 0} in stock
              </label>
              <div className="inv-actions">
                <button
                  className="btn ghost small"
                  onClick={() => startEdit(p)}
                >
                  <Pencil size={13} /> Edit
                </button>
                <button
                  className="btn danger small"
                  onClick={() => removeProduct(p)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export function SellerOrders({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    setError("");
    api
      .sellerOrders(user)
      .then((d) => setOrders(d || []))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load seller orders"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [user]);

  const changeStatus = async (orderId, status) => {
    try {
      setBusyId(orderId);
      await api.updateOrderStatus(user, orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
      );
    } catch (e) {
      setError(e.response?.data?.message || "Could not update order status.");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = orders.filter(
    (o) =>
      filter === "ALL" ||
      String(o.status || "PROCESSING").toUpperCase() === filter,
  );

  return (
    <main className="container inner">
      <small className="kicker">SELLER WORKSPACE</small>
      <div className="inventory-head">
        <div>
          <h1>Orders for your store</h1>
          <p className="lead">
            Only orders containing your products are visible here.
          </p>
        </div>
        <div className="banner-actions">
          <div className="filter">
            <SlidersHorizontal />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="ALL">All statuses</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <button className="btn outline" onClick={load}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <Loader />
      ) : !filtered.length ? (
        <Empty
          title="No orders found"
          message="Orders placed for your products will appear here."
        />
      ) : (
        <div className="orders">
          {filtered.map((o) => (
            <article key={o.id} className="order-card">
              <div className="order-head">
                <div>
                  <ClipboardList />
                  <span>
                    <small>ORDER #{o.id}</small>
                    <b>
                      {o.createdAt
                        ? new Date(o.createdAt).toLocaleDateString()
                        : "Recent order"}
                    </b>
                  </span>
                </div>
                <div className="order-right">
                  <select
                    className="status-select"
                    disabled={busyId === o.id}
                    value={String(o.status || "PROCESSING").toUpperCase()}
                    onChange={(e) => changeStatus(o.id, e.target.value)}
                  >
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                  <strong>{money(o.totalAmount)}</strong>
                </div>
              </div>

              <div className="order-items">
                {(o.items || []).map((item, idx) => (
                  <div key={`${item.productId || idx}`}>
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <b>
                      {money(
                        Number(item.price || 0) * Number(item.quantity || 1),
                      )}
                    </b>
                  </div>
                ))}
              </div>

              {o.shippingAddress && (
                <div className="order-meta">
                  <span>Ship to: {o.shippingAddress}</span>
                  {o.paymentMethod ? (
                    <span>Payment: {o.paymentMethod}</span>
                  ) : null}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
