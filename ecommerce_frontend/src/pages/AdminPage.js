import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import { Button, Card, EmptyState, Input } from "../components/ui";

function dollarsToCents(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

function centsToDollars(cents) {
  const n = Number(cents);
  if (!Number.isFinite(n)) return 0;
  return n / 100;
}

// PUBLIC_INTERFACE
export default function AdminPage() {
  /** Admin: manage products and view orders (backend-backed). */
  const [products, setProducts] = useState({ loading: true, error: null, data: [] });
  const [orders, setOrders] = useState({ loading: true, error: null, data: [] });

  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    description: "",
    sku: "",
    stock_quantity: "10",
    image_url: "",
    is_active: true,
  });
  const [createState, setCreateState] = useState({ loading: false, error: null });

  const load = async () => {
    setProducts({ loading: true, error: null, data: [] });
    setOrders({ loading: true, error: null, data: [] });

    try {
      const p = await api.adminListProducts();
      setProducts({ loading: false, error: null, data: p || [] });
    } catch (e) {
      setProducts({ loading: false, error: e?.message || "Failed to load admin products", data: [] });
    }

    try {
      const o = await api.adminListOrders();
      setOrders({ loading: false, error: null, data: o || [] });
    } catch (e) {
      setOrders({ loading: false, error: e?.message || "Failed to load admin orders", data: [] });
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    setCreateState({ loading: true, error: null });

    if (!newProduct.name.trim()) {
      setCreateState({ loading: false, error: "Name is required." });
      return;
    }

    const priceCents = dollarsToCents(newProduct.price);
    if (priceCents === null) {
      setCreateState({ loading: false, error: "Price must be a valid non-negative number." });
      return;
    }

    const stock = Number(newProduct.stock_quantity);
    if (!Number.isFinite(stock) || stock < 0) {
      setCreateState({ loading: false, error: "Stock quantity must be a valid non-negative number." });
      return;
    }

    try {
      await api.adminCreateProduct({
        sku: newProduct.sku.trim() || null,
        name: newProduct.name.trim(),
        description: newProduct.description.trim() || null,
        price_cents: priceCents,
        currency: "USD",
        image_url: newProduct.image_url.trim() || null,
        stock_quantity: stock,
        is_active: Boolean(newProduct.is_active),
      });
      setNewProduct({
        name: "",
        price: "",
        description: "",
        sku: "",
        stock_quantity: "10",
        image_url: "",
        is_active: true,
      });
      await load();
      setCreateState({ loading: false, error: null });
    } catch (e2) {
      setCreateState({ loading: false, error: e2?.message || "Create failed" });
    }
  };

  return (
    <div className="stack">
      <div className="page-title-row">
        <h1 className="h2">Admin</h1>
        <Button variant="ghost" onClick={load}>
          Refresh
        </Button>
      </div>

      <div className="grid-2">
        <Card title="Create product" subtitle="Add new items to the store.">
          <form className="stack" onSubmit={onCreate}>
            <Input
              label="Name"
              value={newProduct.name}
              onChange={(e) => setNewProduct((s) => ({ ...s, name: e.target.value }))}
            />
            <Input
              label="SKU (optional)"
              value={newProduct.sku}
              onChange={(e) => setNewProduct((s) => ({ ...s, sku: e.target.value }))}
            />
            <Input
              label="Price (USD)"
              type="number"
              step="0.01"
              value={newProduct.price}
              onChange={(e) => setNewProduct((s) => ({ ...s, price: e.target.value }))}
            />
            <Input
              label="Stock quantity"
              type="number"
              step="1"
              min="0"
              value={newProduct.stock_quantity}
              onChange={(e) => setNewProduct((s) => ({ ...s, stock_quantity: e.target.value }))}
            />
            <Input
              label="Image URL (optional)"
              value={newProduct.image_url}
              onChange={(e) => setNewProduct((s) => ({ ...s, image_url: e.target.value }))}
            />
            <Input
              label="Description (optional)"
              value={newProduct.description}
              onChange={(e) => setNewProduct((s) => ({ ...s, description: e.target.value }))}
            />

            {createState.error ? <div className="field-error" role="alert">{createState.error}</div> : null}

            <Button type="submit" disabled={createState.loading} variant="primary">
              {createState.loading ? "Creating…" : "Create"}
            </Button>
          </form>
        </Card>

        <Card title="Backend status" subtitle="Quick connectivity check.">
          <div className="muted">
            Admin endpoints require an <code>admin</code> JWT (user.role=admin).
          </div>
        </Card>
      </div>

      <Card title="Products">
        {products.loading ? <div className="loader">Loading products…</div> : null}
        {products.error ? <div className="callout callout-warn" role="alert">{products.error}</div> : null}
        {!products.loading && !products.data?.length ? (
          <EmptyState title="No products found" description="Create a product using the form above." />
        ) : null}
        <div className="table">
          {products.data?.map((p) => (
            <div className="table-row" key={p.id || JSON.stringify(p)}>
              <div className="table-cell strong">{p.name || "—"}</div>
              <div className="table-cell">${centsToDollars(p.price_cents).toFixed(2)}</div>
              <div className="table-cell muted">Stock: {Number(p.stock_quantity ?? 0)}</div>
              <div className="table-cell muted">{p.is_active ? "Active" : "Inactive"}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Orders">
        {orders.loading ? <div className="loader">Loading orders…</div> : null}
        {orders.error ? <div className="callout callout-warn" role="alert">{orders.error}</div> : null}
        {!orders.loading && !orders.data?.length ? (
          <EmptyState title="No orders" description="Orders will appear here once customers checkout." />
        ) : null}
        <div className="table">
          {orders.data?.map((o) => (
            <div className="table-row" key={o.id || JSON.stringify(o)}>
              <div className="table-cell strong">#{o.id ?? "—"}</div>
              <div className="table-cell">{o.status || "—"}</div>
              <div className="table-cell">
                ${centsToDollars(o.total_cents).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
