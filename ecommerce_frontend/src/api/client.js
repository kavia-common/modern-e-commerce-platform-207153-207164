/**
 * Minimal fetch-based API client.
 * NOTE: backend OpenAPI currently exposes only GET /, but the UI is prepared for
 * typical e-commerce endpoints (products/cart/auth/orders/admin). If those
 * endpoints are added on the backend, wiring is already done here.
 */

const DEFAULT_BASE_URL =
  process.env.REACT_APP_API_BASE ||
  process.env.REACT_APP_BACKEND_URL ||
  "http://localhost:3001";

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
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password }, auth: false }),
  signup: (email, password) => request("/auth/signup", { method: "POST", body: { email, password }, auth: false }),
  me: () => request("/auth/me", { method: "GET" }),

  /** Cart */
  getCart: () => request("/cart", { method: "GET" }),
  addToCart: (productId, quantity) =>
    request("/cart/items", { method: "POST", body: { product_id: productId, quantity } }),
  updateCartItem: (itemId, quantity) =>
    request(`/cart/items/${encodeURIComponent(itemId)}`, { method: "PUT", body: { quantity } }),
  removeCartItem: (itemId) => request(`/cart/items/${encodeURIComponent(itemId)}`, { method: "DELETE" }),

  /** Orders */
  createOrder: () => request("/orders", { method: "POST" }),
  listMyOrders: () => request("/orders", { method: "GET" }),
  getOrder: (id) => request(`/orders/${encodeURIComponent(id)}`, { method: "GET" }),

  /** Admin */
  adminListOrders: () => request("/admin/orders", { method: "GET" }),
  adminListProducts: () => request("/admin/products", { method: "GET" }),
  adminCreateProduct: (product) => request("/admin/products", { method: "POST", body: product }),
  adminUpdateProduct: (id, product) =>
    request(`/admin/products/${encodeURIComponent(id)}`, { method: "PUT", body: product }),
  adminDeleteProduct: (id) => request(`/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
