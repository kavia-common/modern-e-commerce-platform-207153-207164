import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { Button, Card, EmptyState, Badge } from "../components/ui";

const demoProducts = [
  { id: "p-retro-01", name: "Neon Sneakers", price: 79.99, description: "Runs on pure synthwave." },
  { id: "p-retro-02", name: "CRT Hoodie", price: 49.0, description: "Soft pixels, sharp vibes." },
  { id: "p-retro-03", name: "Laser Mug", price: 19.5, description: "Caffeine at 60fps." },
];

function priceToDollars(product) {
  // Backend uses price_cents; demo data uses price in dollars.
  if (!product) return 0;
  if (Number.isFinite(Number(product.price_cents))) return Number(product.price_cents) / 100;
  if (Number.isFinite(Number(product.price))) return Number(product.price);
  return 0;
}

// PUBLIC_INTERFACE
export default function StorePage() {
  /** Storefront product grid. */
  const [state, setState] = useState({ loading: true, error: null, products: [] });

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) setState({ loading: true, error: null, products: [] });
      try {
        const products = await api.listProducts();
        if (mounted) setState({ loading: false, error: null, products: products || [] });
      } catch (e) {
        // fallback to demo data to keep UI usable while backend evolves
        if (mounted) setState({ loading: false, error: e?.message || "Failed to load products", products: demoProducts });
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const products = useMemo(() => state.products || [], [state.products]);

  return (
    <div className="stack">
      <div className="hero">
        <div className="hero-left">
          <h1 className="h1">RetroShop</h1>
          <p className="lead">
            A neon-lit e-commerce demo: browse products, add to cart, checkout, and manage orders.
          </p>
          {state.error ? (
            <div className="callout callout-warn" role="status">
              <strong>Backend note:</strong> {state.error}. Showing demo products.
            </div>
          ) : (
            <div className="callout callout-ok" role="status">
              Connected to backend products endpoint.
            </div>
          )}
        </div>
        <div className="hero-right">
          <div className="pixel-panel" aria-hidden="true">
            <div className="scanline" />
            <div className="pixel-text">INSERT COIN</div>
          </div>
        </div>
      </div>

      {state.loading ? <div className="loader">Loading products…</div> : null}

      {!state.loading && products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="Add products in the admin dashboard, then come back."
          action={<Button as="link" to="/admin" variant="primary">Go to Admin</Button>}
        />
      ) : null}

      <div className="grid">
        {products.map((p) => (
          <Card
            key={p.id}
            title={p.name || p.title || "Unnamed"}
            subtitle={p.description || "No description"}
            actions={
              <Badge tone="info">
                ${priceToDollars(p).toFixed(2)}
              </Badge>
            }
          >
            <div className="card-row">
              <Button as="link" to={`/products/${encodeURIComponent(p.id)}`} variant="ghost">
                View
              </Button>
              <Button as="link" to="/cart" state={{ add: p }} variant="primary">
                Add to cart
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <div className="muted">
        Tip: Try <Link to="/login">logging in</Link> to access Orders and Admin (if your backend supports it).
      </div>
    </div>
  );
}
