import axios from 'axios';
import { localStore } from './localStore';
import { userId } from './utils/auth';

const base = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');
const http = axios.create({ baseURL: base, timeout: 30000 });

http.interceptors.request.use(c => {
  const token = localStorage.getItem('token');
  if (token && !token.startsWith('local-')) {
    c.headers.Authorization = `Bearer ${token}`;
  }
  return c;
});

const data = r => r.data;
const LOCAL_MODE_KEY = 'marketly_local_mode';
const EXTRAS_KEY = 'marketly_product_extras';

function readExtras() {
  try {
    return JSON.parse(localStorage.getItem(EXTRAS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveProductExtras(product, payload) {
  if (!product?.id) return;
  const extras = readExtras();
  extras[String(product.id)] = {
    imageUrl: payload.imageUrl || extras[String(product.id)]?.imageUrl || '',
    stock: payload.stock ?? extras[String(product.id)]?.stock ?? null,
    category: payload.category || extras[String(product.id)]?.category || '',
    description: payload.description || extras[String(product.id)]?.description || '',
  };
  localStorage.setItem(EXTRAS_KEY, JSON.stringify(extras));
}

function removeProductExtras(pid) {
  const extras = readExtras();
  delete extras[String(pid)];
  localStorage.setItem(EXTRAS_KEY, JSON.stringify(extras));
}

function applyExtras(product) {
  if (!product) return product;
  const extra = readExtras()[String(product.id)];
  if (!extra) return product;
  return {
    ...product,
    imageUrl: product.imageUrl ?? product.imageURL ?? product.image ?? (extra.imageUrl || null),
    stock: product.stock ?? extra.stock ?? null,
    category: product.category ?? (extra.category || null),
    description: product.description ?? (extra.description || null),
  };
}

function isLocalSession() {
  const token = localStorage.getItem('token') || '';
  return token.startsWith('local-') || sessionStorage.getItem(LOCAL_MODE_KEY) === '1';
}

function setLocalMode(active) {
  if (active) sessionStorage.setItem(LOCAL_MODE_KEY, '1');
  else sessionStorage.removeItem(LOCAL_MODE_KEY);
}

async function withFallback(remoteCall, localCall, fallbackStatuses = []) {
  if (isLocalSession()) {
    return localCall();
  }
  try {
    return await remoteCall();
  } catch (err) {
    const status = err?.response?.status;
    if (!err?.response) {
      setLocalMode(true);
      return localCall();
    }
    if (fallbackStatuses.includes(status)) {
      return localCall();
    }
    throw err;
  }
}

export const clearApiSession = () => {
  setLocalMode(false);
};

export const api = {
  login: async p => {
    setLocalMode(false);
    return withFallback(
      async () => data(await http.post('/api/users/login', p)),
      () => localStore.login(p)
    );
  },

  register: async p => {
    setLocalMode(false);
    return withFallback(
      async () => data(await http.post('/api/users/register', p)),
      () => localStore.register(p)
    );
  },

  products: async () =>
    withFallback(
      async () => (data(await http.get('/api/products')) || []).map(applyExtras),
      () => localStore.products()
    ),

  product: async id =>
    withFallback(
      async () => {
        try {
          return applyExtras(data(await http.get(`/api/products/${id}`)));
        } catch (err) {
          if (err?.response?.status === 404 || err?.response?.status === 405) {
            const list = data(await http.get('/api/products')) || [];
            const found = list.find(p => String(p.id) === String(id));
            if (found) return applyExtras(found);
          }
          throw err;
        }
      },
      () => localStore.product(id)
    ),

  sellerProducts: async user => {
    const uid = userId(user);
    return withFallback(
      async () => {
        try {
          return (data(await http.get(`/api/products/seller/${uid}`)) || []).map(applyExtras);
        } catch (err) {
          if (err?.response?.status === 404 || err?.response?.status === 405) {
            const all = data(await http.get('/api/products')) || [];
            return all
              .filter(p => String(p.sellerId ?? p.ownerId ?? p.userId ?? '') === String(uid))
              .map(applyExtras);
          }
          throw err;
        }
      },
      () => localStore.sellerProducts(uid)
    );
  },

  createProduct: async (user, payload) =>
    withFallback(
      async () => {
        const uid = userId(user);
        const created = data(
          await http.post('/api/products', {
            ...payload,
            userId: uid,
            sellerId: uid,
          })
        );
        saveProductExtras(created, payload);
        return applyExtras(created);
      },
      () => localStore.createProduct(user, payload),
      [404, 405, 501]
    ),

  updateProduct: async (user, pid, payload) =>
    withFallback(
      async () => {
        const uid = userId(user);
        const updated = data(
          await http.put(`/api/products/${pid}`, {
            ...payload,
            userId: uid,
            sellerId: uid,
          })
        );
        saveProductExtras(updated || { id: pid }, payload);
        return applyExtras(updated);
      },
      () => localStore.updateProduct(user, pid, payload),
      [404, 405, 501]
    ),

  deleteProduct: async (user, pid) =>
    withFallback(
      async () => {
        const res = data(await http.delete(`/api/products/${pid}`));
        removeProductExtras(pid);
        return res;
      },
      () => localStore.deleteProduct(user, pid),
      [404, 405, 501]
    ),

  cart: async id =>
    withFallback(
      async () =>
        (data(await http.get(`/api/cart/${id}`)) || []).map(i =>
          applyExtras({
            ...i,
            id: i.productId ?? i.id,
            name: i.productName ?? i.name,
            price: i.price ?? i.productPrice,
          })
        ),
      () => localStore.cart(id)
    ),

  add: async (id, pid, quantity = 1) =>
    withFallback(
      async () => data(await http.post(`/api/cart/${id}/items`, { productId: pid, quantity })),
      () => localStore.addToCart(id, pid, quantity)
    ),

  update: async (id, pid, quantity) =>
    withFallback(
      async () => data(await http.put(`/api/cart/${id}/items/${pid}`, { quantity })),
      () => localStore.updateCart(id, pid, quantity)
    ),

  remove: async (id, pid) =>
    withFallback(
      async () => data(await http.delete(`/api/cart/${id}/items/${pid}`)),
      () => localStore.removeFromCart(id, pid)
    ),

  clear: async id =>
    withFallback(
      async () => data(await http.delete(`/api/cart/${id}`)),
      () => localStore.clearCart(id)
    ),

  checkout: async (id, shippingAddress, paymentMethod = 'Cash on Delivery') =>
    withFallback(
      async () =>
        data(await http.post(`/api/orders/checkout/${id}`, { shippingAddress, paymentMethod })),
      () => localStore.checkout(id, shippingAddress, paymentMethod)
    ),

  orders: async id =>
    withFallback(
      async () => data(await http.get(`/api/orders/user/${id}`)),
      () => localStore.orders(id)
    ),

  sellerOrders: async user => {
    const uid = userId(user);
    return withFallback(
      async () => data(await http.get(`/api/orders/seller/${uid}`)),
      () => localStore.sellerOrders(uid),
      [404, 405, 501]
    );
  },

  updateOrderStatus: async (user, orderId, status) =>
    withFallback(
      async () => data(await http.put(`/api/orders/${orderId}/status`, { status })),
      () => localStore.updateOrderStatus(userId(user), orderId, status),
      [404, 405, 501]
    ),
};
