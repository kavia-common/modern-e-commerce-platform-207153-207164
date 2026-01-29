import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import { Button, Card, EmptyState, Input } from "../components/ui";

// PUBLIC_INTERFACE
export default function AdminPage() {
  /** Admin: manage products and view orders (if backend supports). */
  const [products, setProducts] = useState({ loading: true, error: null, data: [] });
  const [orders, setOrders] = useState({ loading: true, error: null, data: [] });

  const [newProduct, setNewProduct] = useState({ name: "", price: "", description: "" });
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

    const price = Number(newProduct.price);
    if (!newProduct.name.trim()) {
      setCreateState({ loading: false, error: "Name is required." });
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setCreateState({ loading: false, error: "Price must be a valid number." });
      return;
    }

    try {
      await api.adminCreateProduct({
        name: newProduct.name.trim(),
        price,
        description: newProduct.description.trim(),
      });
      setNewProduct({ name: "", price: "", description: "" });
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
        <Button variant="ghost" onClick={load}>Refresh</Button>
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
              label="Price"
              type="number"
              step="0.01"
              value={newProduct.price}
              onChange={(e) => setNewProduct((s) => ({ ...s, price: e.target.value }))}
            />
            <Input
              label="Description"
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
            This UI expects admin endpoints under <code>/admin</code>. If missing, you will see errors below.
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
            <div className="table-row" key={p.id || p.product_id || JSON.stringify(p)}>
              <div className="table-cell strong">{p.name || p.title || "—"}</div>
              <div className="table-cell">${Number(p.price ?? 0).toFixed(2)}</div>
              <div className="table-cell muted">{p.id || p.product_id || "—"}</div>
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
            <div className="table-row" key={o.id || o.order_id || JSON.stringify(o)}>
              <div className="table-cell strong">#{o.id || o.order_id || "—"}</div>
              <div className="table-cell">{o.status || "—"}</div>
              <div className="table-cell">${Number(o.total ?? 0).toFixed(2)}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
