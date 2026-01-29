/**
 * Minimal fetch-based API client for the RetroShop frontend.
 *
 * This client is aligned with the FastAPI backend in ecommerce_backend:
 * - Auth:    POST /auth/register, POST /auth/login, GET /auth/me
 * - Products:GET /products, GET /products/{id}
 * - Cart:    GET /cart, PUT /cart/items, DELETE /cart/items/{product_id}, DELETE /cart
 * - Orders:  POST /orders/checkout, GET /orders, GET /orders/{order_id}
 * - Admin:   /admin/products*, /admin/orders*
 *
 * Configure the backend base URL via:
 *  - REACT_APP_API_BASE, or
 *  - REACT_APP_BACKEND_URL
 *
 * Example:
 *  REACT_APP_API_BASE=https://<your-backend-preview>
 */

const DEFAULT_BASE_URL =
  process.env.REACT_APP_API_BASE ||
  process.env.REACT_APP_BACKEND_URL ||
  // In Kavia preview environments, frontend/backed are usually reachable via the
  // same origin reverse-proxy. Default to same-origin so fetch works without
  // requiring custom env configuration.
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

const TOKEN_STORAGE_KEY = "retroshop_token";

// PUBLIC_INTERFACE
export function getApiBaseUrl() {
  /** Returns the API base URL configured via env. */
  return DEFAULT_BASE_URL;
}

// PUBLIC_INTERFACE
export function getAuthToken() {
  /** Returns the currently stored auth token (or null). */
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

// PUBLIC_INTERFACE
export function setAuthToken(token) {
  /** Persists an auth token. Pass null/empty to clear it. */
  try {
    if (!token) window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    else window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors (private mode, etc.)
  }
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request(path, { method = "GET", body, headers = {}, auth = true } = {}) {
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  const finalHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined && !(body instanceof FormData)) {
    finalHeaders["Content-Type"] = "application/json";
  }

  const token = getAuthToken();
  if (auth && token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const resp = await fetch(url, {
    method,
    headers: finalHeaders,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  const payload = await parseJsonSafe(resp);

  if (!resp.ok) {
    const message =
      (payload && payload.detail) ||
      (payload && payload.message) ||
      `Request failed (${resp.status})`;
    const err = new Error(message);
    err.status = resp.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

// PUBLIC_INTERFACE
export const api = {
  /** Health check for backend connectivity. */
  health: () => request("/", { method: "GET", auth: false }),

  /** Products */
  listProducts: () => request("/products", { method: "GET", auth: false }),
  getProduct: (id) => request(`/products/${encodeURIComponent(id)}`, { method: "GET", auth: false }),

  /** Auth */
  register: (email, password, fullName) =>
    request("/auth/register", {
      method: "POST",
      body: { email, password, full_name: fullName || null },
      auth: false,
    }),
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: { email, password }, auth: false }),
  me: () => request("/auth/me", { method: "GET" }),

  /** Cart */
  getCart: () => request("/cart", { method: "GET" }),
  upsertCartItem: (productId, quantity) =>
    request("/cart/items", { method: "PUT", body: { product_id: productId, quantity } }),
  removeCartItemByProductId: (productId) =>
    request(`/cart/items/${encodeURIComponent(productId)}`, { method: "DELETE" }),
  clearCart: () => request("/cart", { method: "DELETE" }),

  /** Orders */
  checkout: ({ taxCents = 0, shippingCents = 0 } = {}) =>
    request("/orders/checkout", { method: "POST", body: { tax_cents: taxCents, shipping_cents: shippingCents } }),
  listMyOrders: () => request("/orders", { method: "GET" }),
  getOrder: (id) => request(`/orders/${encodeURIComponent(id)}`, { method: "GET" }),

  /** Admin */
  adminListOrders: () => request("/admin/orders", { method: "GET" }),
  adminGetOrder: (orderId) => request(`/admin/orders/${encodeURIComponent(orderId)}`, { method: "GET" }),
  adminUpdateOrderStatus: (orderId, status) =>
    request(`/admin/orders/${encodeURIComponent(orderId)}/status`, { method: "PATCH", body: { status } }),

  adminListProducts: () => request("/admin/products", { method: "GET" }),
  adminCreateProduct: (product) => request("/admin/products", { method: "POST", body: product }),
  adminUpdateProduct: (id, product) =>
    request(`/admin/products/${encodeURIComponent(id)}`, { method: "PATCH", body: product }),
  adminDeleteProduct: (id) => request(`/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
