import { displayName, roleOf, userId } from "./utils/auth.js";
import { normalizeImageUrl } from "./utils/image.js";

const KEYS = {
  users: "marketly_users",
  products: "marketly_products",
  carts: "marketly_carts",
  orders: "marketly_orders",
  seedVersion: "marketly_products_seed_version",
};

const SEED_VERSION = "2026-12-07-v2";

const SEED_PRODUCTS = [
  {
    id: "seed-1",
    sellerId: "marketly-store",
    sellerName: "Marketly Official",
    name: "Studio Wireless Headphones",
    category: "Electronics",
    price: 3499,
    stock: 14,
    imageUrl: "/images/products/studio-headphones.jpg",
    description:
      "Over-ear wireless headphones with active noise cancellation, plush ear cushions, and 40-hour battery life.",
  },
  {
    id: "seed-2",
    sellerId: "marketly-store",
    sellerName: "Marketly Official",
    name: "Chronos Smart Watch",
    category: "Electronics",
    price: 4999,
    stock: 10,
    imageUrl: "/images/products/smart-watch.jpg",
    description:
      "Minimalist round AMOLED smartwatch with fitness tracking, heart-rate monitor, and 7-day battery.",
  },
  {
    id: "seed-3",
    sellerId: "marketly-store",
    sellerName: "Marketly Official",
    name: "Urban Commuter Backpack",
    category: "Accessories",
    price: 2299,
    stock: 12,
    imageUrl: "/images/products/commuter-backpack.jpg",
    description:
      "Water-resistant structured canvas backpack with a padded 15-inch laptop sleeve and organizer pockets.",
  },
  {
    id: "seed-4",
    sellerId: "marketly-store",
    sellerName: "Marketly Official",
    name: "AeroStride Running Sneakers",
    category: "Fashion",
    price: 3299,
    stock: 16,
    imageUrl: "/images/products/running-sneakers.jpg",
    description:
      "Lightweight breathable knit running shoes with responsive cushioned soles for daily training.",
  },
  {
    id: "seed-5",
    sellerId: "marketly-store",
    sellerName: "Marketly Official",
    name: "Barista Espresso Maker",
    category: "Home",
    price: 6499,
    stock: 7,
    imageUrl: "/images/products/espresso-maker.jpg",
    description:
      "Compact matte-finish countertop espresso machine engineered for rich crema at the touch of a button.",
  },
  {
    id: "seed-6",
    sellerId: "marketly-store",
    sellerName: "Marketly Official",
    name: "Nordic Ceramic Planter",
    category: "Lifestyle",
    price: 799,
    stock: 22,
    imageUrl: "/images/products/ceramic-planter.jpg",
    description:
      "Glazed pastel-mint ceramic indoor planter pot with a thriving low-maintenance succulent.",
  },
];

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureProducts() {
  if (localStorage.getItem(KEYS.products) === null) {
    write(KEYS.products, SEED_PRODUCTS);
    localStorage.setItem(KEYS.seedVersion, SEED_VERSION);
    return [...SEED_PRODUCTS];
  }
  const existing = read(KEYS.products, []);
  if (localStorage.getItem(KEYS.seedVersion) !== SEED_VERSION) {
    const customProducts = existing.filter(
      (p) => !String(p?.id || "").startsWith("seed-"),
    );
    const next = [...customProducts, ...SEED_PRODUCTS];
    write(KEYS.products, next);
    localStorage.setItem(KEYS.seedVersion, SEED_VERSION);
    return next;
  }
  return existing;
}

function apiError(message, status = 400) {
  const err = new Error(message);
  err.response = { status, data: { message } };
  return err;
}

function sanitizeUser(u) {
  if (!u) return null;
  const { password: _pw, ...safe } = u;
  return safe;
}

export const localStore = {
  register({ name, email, password, role }) {
    const users = read(KEYS.users, []);
    const cleanEmail = String(email || "")
      .trim()
      .toLowerCase();
    const cleanName = String(name || "").trim();
    const cleanRole =
      String(role || "BUYER").toUpperCase() === "SELLER" ? "SELLER" : "BUYER";

    if (!cleanName || !cleanEmail || !password) {
      throw apiError("Please fill in all required fields.");
    }
    if (users.some((u) => u.email === cleanEmail)) {
      throw apiError("An account with this email already exists.", 409);
    }

    const newUser = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      email: cleanEmail,
      password,
      role: cleanRole,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    write(KEYS.users, users);

    const safe = sanitizeUser(newUser);
    return { user: safe, token: `local-${safe.id}` };
  },

  login({ email, password }) {
    const users = read(KEYS.users, []);
    const cleanEmail = String(email || "")
      .trim()
      .toLowerCase();
    const found = users.find(
      (u) => u.email === cleanEmail && u.password === password,
    );
    if (!found) {
      throw apiError("Invalid email or password.", 401);
    }
    const safe = sanitizeUser(found);
    return { user: safe, token: `local-${safe.id}` };
  },

  products() {
    return ensureProducts();
  },

  product(id) {
    const found = ensureProducts().find((p) => String(p.id) === String(id));
    if (!found) throw apiError("Product not found.", 404);
    return found;
  },

  sellerProducts(sid) {
    return ensureProducts().filter((p) => String(p.sellerId) === String(sid));
  },

  createProduct(user, payload) {
    if (roleOf(user) !== "SELLER") {
      throw apiError("Only seller accounts can create products.", 403);
    }
    const products = ensureProducts();
    const newProduct = {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sellerId: String(userId(user)),
      sellerName: displayName(user),
      name: String(payload.name || "").trim(),
      category: String(payload.category || "General").trim() || "General",
      price: Number(payload.price || 0),
      stock: Math.max(0, Math.floor(Number(payload.stock || 0))),
      imageUrl: normalizeImageUrl(payload.imageUrl),
      description: String(payload.description || "").trim(),
      createdAt: new Date().toISOString(),
    };
    products.unshift(newProduct);
    write(KEYS.products, products);
    return newProduct;
  },

  updateProduct(user, pid, payload) {
    if (roleOf(user) !== "SELLER") {
      throw apiError("Only seller accounts can update products.", 403);
    }
    const products = ensureProducts();
    const idx = products.findIndex((p) => String(p.id) === String(pid));
    if (idx === -1) throw apiError("Product not found.", 404);
    if (String(products[idx].sellerId) !== String(userId(user))) {
      throw apiError("You can only edit your own products.", 403);
    }

    products[idx] = {
      ...products[idx],
      name: String(payload.name ?? products[idx].name).trim(),
      category:
        String(payload.category ?? products[idx].category).trim() || "General",
      price: Number(payload.price ?? products[idx].price),
      stock: Math.max(
        0,
        Math.floor(Number(payload.stock ?? products[idx].stock)),
      ),
      imageUrl: normalizeImageUrl(
        payload.imageUrl ?? products[idx].imageUrl ?? "",
      ),
      description: String(
        payload.description ?? products[idx].description ?? "",
      ).trim(),
    };
    write(KEYS.products, products);
    return products[idx];
  },

  deleteProduct(user, pid) {
    if (roleOf(user) !== "SELLER") {
      throw apiError("Only seller accounts can delete products.", 403);
    }
    const products = ensureProducts();
    const target = products.find((p) => String(p.id) === String(pid));
    if (!target) throw apiError("Product not found.", 404);
    if (String(target.sellerId) !== String(userId(user))) {
      throw apiError("You can only delete your own products.", 403);
    }

    write(
      KEYS.products,
      products.filter((p) => String(p.id) !== String(pid)),
    );

    const carts = read(KEYS.carts, {});
    for (const key of Object.keys(carts)) {
      carts[key] = (carts[key] || []).filter(
        (i) => String(i.productId) !== String(pid),
      );
    }
    write(KEYS.carts, carts);
    return { deleted: true };
  },

  cart(uid) {
    const carts = read(KEYS.carts, {});
    const products = ensureProducts();
    const items = carts[String(uid)] || [];
    return items.map((item) => {
      const p = products.find(
        (prod) => String(prod.id) === String(item.productId),
      );
      return {
        ...item,
        id: item.productId,
        name: p ? p.name : item.name,
        price: p ? p.price : item.price,
        imageUrl: p ? p.imageUrl : item.imageUrl,
        stock: p ? p.stock : item.stock,
      };
    });
  },

  addToCart(uid, pid, quantity = 1) {
    const products = ensureProducts();
    const product = products.find((p) => String(p.id) === String(pid));
    if (!product) throw apiError("Product not found.", 404);
    if (Number(product.stock) < 1)
      throw apiError("This product is out of stock.");

    const carts = read(KEYS.carts, {});
    const list = carts[String(uid)] || [];
    const existing = list.find((i) => String(i.productId) === String(pid));
    const addQty = Math.max(1, Number(quantity || 1));

    if (existing) {
      existing.quantity = Math.min(
        Number(product.stock),
        Number(existing.quantity) + addQty,
      );
    } else {
      list.push({
        productId: product.id,
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl || "",
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        quantity: Math.min(Number(product.stock), addQty),
      });
    }
    carts[String(uid)] = list;
    write(KEYS.carts, carts);
    return list;
  },

  updateCart(uid, pid, quantity) {
    const carts = read(KEYS.carts, {});
    const list = carts[String(uid)] || [];
    const products = ensureProducts();
    const product = products.find((p) => String(p.id) === String(pid));
    const maxStock = product ? Number(product.stock) : quantity;

    const item = list.find((i) => String(i.productId) === String(pid));
    if (item) {
      item.quantity = Math.max(1, Math.min(maxStock || 1, Number(quantity)));
      carts[String(uid)] = list;
      write(KEYS.carts, carts);
    }
    return list;
  },

  removeFromCart(uid, pid) {
    const carts = read(KEYS.carts, {});
    carts[String(uid)] = (carts[String(uid)] || []).filter(
      (i) => String(i.productId) !== String(pid),
    );
    write(KEYS.carts, carts);
    return carts[String(uid)];
  },

  clearCart(uid) {
    const carts = read(KEYS.carts, {});
    carts[String(uid)] = [];
    write(KEYS.carts, carts);
    return [];
  },

  checkout(uid, shippingAddress, paymentMethod = "Cash on Delivery") {
    const carts = read(KEYS.carts, {});
    const list = carts[String(uid)] || [];
    if (!list.length) throw apiError("Your cart is empty.");

    const products = ensureProducts();
    const orderItems = list.map((item) => {
      const p = products.find(
        (prod) => String(prod.id) === String(item.productId),
      );
      if (!p) throw apiError(`${item.name} is no longer available.`);
      if (Number(p.stock) < Number(item.quantity)) {
        throw apiError(`Only ${p.stock} left in stock for ${p.name}.`);
      }
      p.stock = Number(p.stock) - Number(item.quantity);
      return {
        productId: p.id,
        name: p.name,
        price: Number(p.price),
        quantity: Number(item.quantity),
        imageUrl: p.imageUrl || "",
        sellerId: p.sellerId,
        sellerName: p.sellerName,
      };
    });

    write(KEYS.products, products);

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const orders = read(KEYS.orders, []);
    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      userId: String(uid),
      items: orderItems,
      totalAmount,
      shippingAddress: String(shippingAddress || "").trim(),
      paymentMethod: String(paymentMethod || "Cash on Delivery"),
      status: "PROCESSING",
      createdAt: new Date().toISOString(),
    };
    orders.unshift(newOrder);
    write(KEYS.orders, orders);

    carts[String(uid)] = [];
    write(KEYS.carts, carts);
    return newOrder;
  },

  orders(uid) {
    const orders = read(KEYS.orders, []);
    return orders.filter((o) => String(o.userId) === String(uid));
  },

  sellerOrders(sid) {
    const orders = read(KEYS.orders, []);
    return orders
      .map((order) => {
        const myItems = (order.items || []).filter(
          (item) => String(item.sellerId) === String(sid),
        );
        if (!myItems.length) return null;
        const sellerTotal = myItems.reduce(
          (sum, item) =>
            sum + Number(item.price || 0) * Number(item.quantity || 1),
          0,
        );
        // Only return shipping details & seller's own items — never other sellers' items or buyer account details
        return {
          id: order.id,
          status: order.status || "PROCESSING",
          shippingAddress: order.shippingAddress,
          paymentMethod: order.paymentMethod,
          createdAt: order.createdAt,
          items: myItems,
          totalAmount: sellerTotal,
        };
      })
      .filter(Boolean);
  },

  updateOrderStatus(sid, orderId, status) {
    const orders = read(KEYS.orders, []);
    const idx = orders.findIndex((o) => String(o.id) === String(orderId));
    if (idx === -1) throw apiError("Order not found.", 404);
    const hasSellerItem = (orders[idx].items || []).some(
      (item) => String(item.sellerId) === String(sid),
    );
    if (!hasSellerItem) {
      throw apiError("You do not have permission to update this order.", 403);
    }
    orders[idx].status = status;
    write(KEYS.orders, orders);
    return orders[idx];
  },
};
