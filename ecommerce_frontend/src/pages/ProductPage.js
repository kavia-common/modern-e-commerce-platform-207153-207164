import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { Button, Card, Input } from "../components/ui";

const demoById = {
  "p-retro-01": { id: "p-retro-01", name: "Neon Sneakers", price: 79.99, description: "Runs on pure synthwave." },
  "p-retro-02": { id: "p-retro-02", name: "CRT Hoodie", price: 49.0, description: "Soft pixels, sharp vibes." },
  "p-retro-03": { id: "p-retro-03", name: "Laser Mug", price: 19.5, description: "Caffeine at 60fps." },
};

function priceToDollars(product) {
  // Backend uses price_cents; demo data uses price in dollars.
  if (!product) return 0;
  if (Number.isFinite(Number(product.price_cents))) return Number(product.price_cents) / 100;
  if (Number.isFinite(Number(product.price))) return Number(product.price);
  return 0;
}

// PUBLIC_INTERFACE
export default function ProductPage() {
  /** Product detail + add-to-cart helper. */
  const { id } = useParams();
  const nav = useNavigate();
  const loc = useLocation();
  const [qty, setQty] = useState(1);
  const [state, setState] = useState({ loading: true, error: null, product: null });
  const [action, setAction] = useState({ loading: false, error: null });

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) setState({ loading: true, error: null, product: null });
      try {
        const p = await api.getProduct(id);
        if (mounted) setState({ loading: false, error: null, product: p });
      } catch (e) {
        const fallback = demoById[id] || { id, name: `Product ${id}`, price: 0, description: "Demo placeholder." };
        if (mounted) setState({ loading: false, error: e?.message || "Failed to load product", product: fallback });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  const product = useMemo(() => state.product, [state.product]);

  const onAdd = async () => {
    if (!product) return;
    const q = Number(qty);
    if (!Number.isFinite(q) || q <= 0) {
      setAction({ loading: false, error: "Quantity must be a positive number." });
      return;
    }

    setAction({ loading: true, error: null });
    try {
      // try backend cart; if not available, still route user to cart with state
      await api.addToCart(product.id, q);
      nav("/cart");
    } catch (e) {
      nav("/cart", { state: { add: product, qty: q, from: loc.pathname } });
    } finally {
      setAction((s) => ({ ...s, loading: false }));
    }
  };

  return (
    <div className="stack">
      <Button variant="ghost" onClick={() => nav(-1)}>← Back</Button>

      {state.loading ? <div className="loader">Loading product…</div> : null}

      {state.error ? (
        <div className="callout callout-warn" role="status">
          <strong>Backend note:</strong> {state.error}. Showing demo product.
        </div>
      ) : null}

      {product ? (
        <Card
          title={product.name || product.title || "Product"}
          subtitle={product.description || "No description"}
          actions={<div className="price-tag">${priceToDollars(product).toFixed(2)}</div>}
        >
          <div className="row">
            <Input
              label="Quantity"
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              aria-label="Quantity"
            />
            <div className="spacer" />
            <Button onClick={onAdd} disabled={action.loading} variant="primary">
              {action.loading ? "Adding…" : "Add to cart"}
            </Button>
          </div>
          {action.error ? <div className="field-error" role="alert">{action.error}</div> : null}
        </Card>
      ) : null}
    </div>
  );
}
