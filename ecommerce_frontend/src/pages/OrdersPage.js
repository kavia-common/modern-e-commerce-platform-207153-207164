import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import { Button, Card, EmptyState } from "../components/ui";

// PUBLIC_INTERFACE
export default function OrdersPage() {
  /** User orders listing. */
  const [state, setState] = useState({ loading: true, error: null, orders: [] });

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) setState({ loading: true, error: null, orders: [] });
      try {
        const orders = await api.listMyOrders();
        if (mounted) setState({ loading: false, error: null, orders: orders || [] });
      } catch (e) {
        if (mounted) setState({ loading: false, error: e?.message || "Failed to load orders", orders: [] });
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="stack">
      <div className="page-title-row">
        <h1 className="h2">Orders</h1>
        <Button as="link" to="/cart" variant="ghost">View cart</Button>
      </div>

      {state.loading ? <div className="loader">Loading orders…</div> : null}
      {state.error ? (
        <div className="callout callout-warn" role="alert">
          {state.error}
        </div>
      ) : null}

      {!state.loading && !state.orders?.length ? (
        <EmptyState
          title="No orders yet"
          description="Checkout from the cart to create your first order."
          action={<Button as="link" to="/" variant="primary">Browse products</Button>}
        />
      ) : null}

      {state.orders?.map((o) => (
        <Card
          key={o.id || o.order_id || JSON.stringify(o)}
          title={`Order #${o.id || o.order_id || "—"}`}
          subtitle={o.status ? `Status: ${o.status}` : "Status: unknown"}
          actions={<div className="price-tag">${Number(o.total ?? 0).toFixed(2)}</div>}
        >
          <div className="muted">
            Created: {o.created_at || o.createdAt || "—"}
          </div>
        </Card>
      ))}
    </div>
  );
}
