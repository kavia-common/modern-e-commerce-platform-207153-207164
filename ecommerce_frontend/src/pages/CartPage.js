import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { Button, Card, EmptyState, Input } from "../components/ui";

function readLocalCart() {
  try {
    const raw = window.localStorage.getItem("retroshop_cart");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalCart(items) {
  try {
    window.localStorage.setItem("retroshop_cart", JSON.stringify(items));
  } catch {
    // ignore
  }
}

function priceFromProduct(product) {
  // Backend uses price_cents; demo data uses price in dollars.
  if (!product) return 0;
  if (Number.isFinite(Number(product.price_cents))) return Number(product.price_cents) / 100;
  if (Number.isFinite(Number(product.price))) return Number(product.price);
  return 0;
}

// PUBLIC_INTERFACE
export default function CartPage() {
  /** Cart UI; uses backend if available, otherwise localStorage fallback. */
  const loc = useLocation();
  const nav = useNavigate();
  const [mode, setMode] = useState("unknown"); // "backend" | "local"
  const [state, setState] = useState({ loading: true, error: null, items: [] });
  const [checkout, setCheckout] = useState({ loading: false, error: null, ok: false });

  // accept "add to cart" via navigation state (demo fallback)
  useEffect(() => {
    const added = loc.state?.add;
    const qty = Number(loc.state?.qty || 1);
    if (!added) return;

    const current = readLocalCart();
    const existing = current.find((x) => x.product?.id === added.id);
    const next = existing
      ? current.map((x) => (x.product?.id === added.id ? { ...x, quantity: x.quantity + qty } : x))
      : [...current, { id: `local-${added.id}`, product: added, quantity: qty }];

    writeLocalCart(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {
    setState({ loading: true, error: null, items: [] });
    try {
      const cart = await api.getCart();
      const items = cart?.items || [];
      setMode("backend");
      setState({ loading: false, error: null, items });
    } catch (e) {
      setMode("local");
      const local = readLocalCart();
      setState({ loading: false, error: e?.message || "Backend cart unavailable; using local cart.", items: local });
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const items = useMemo(() => state.items || [], [state.items]);

  const subtotal = useMemo(() => {
    return items.reduce((sum, it) => {
      const price = priceFromProduct(it.product);
      const q = Number(it.quantity ?? 1);
      return sum + price * q;
    }, 0);
  }, [items]);

  const updateQty = async (item, newQty) => {
    const q = Number(newQty);
    if (!Number.isFinite(q) || q <= 0) return;

    if (mode === "backend") {
      try {
        // Backend is keyed by (cart_id, product_id). Upsert requires product_id.
        await api.upsertCartItem(item.product?.id, q);
        await load();
        return;
      } catch {
        // fallthrough to local
      }
    }

    const local = readLocalCart().map((x) => (x.id === item.id ? { ...x, quantity: q } : x));
    writeLocalCart(local);
    setState((s) => ({ ...s, items: local }));
  };

  const removeItem = async (item) => {
    if (mode === "backend") {
      try {
        await api.removeCartItemByProductId(item.product?.id);
        await load();
        return;
      } catch {
        // fallthrough to local
      }
    }
    const local = readLocalCart().filter((x) => x.id !== item.id);
    writeLocalCart(local);
    setState((s) => ({ ...s, items: local }));
  };

  const onCheckout = async () => {
    setCheckout({ loading: true, error: null, ok: false });
    try {
      await api.checkout({ taxCents: 0, shippingCents: 0 });
      setCheckout({ loading: false, error: null, ok: true });
      // clear local cart
      writeLocalCart([]);
      nav("/orders");
    } catch (e) {
      setCheckout({ loading: false, error: e?.message || "Checkout failed", ok: false });
    }
  };

  return (
    <div className="stack">
      <div className="page-title-row">
        <h1 className="h2">Cart</h1>
        <div className="muted">
          Mode: <strong>{mode === "backend" ? "Backend" : "Local"}</strong>
        </div>
      </div>

      {state.error ? (
        <div className="callout callout-warn" role="status">
          <strong>Note:</strong> {state.error}
        </div>
      ) : null}

      {state.loading ? <div className="loader">Loading cart…</div> : null}

      {!state.loading && items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add something neon and come back."
          action={
            <Button as="link" to="/" variant="primary">
              Browse products
            </Button>
          }
        />
      ) : null}

      {items.map((it) => (
        <Card
          key={it.product?.id ?? it.id}
          title={it.product?.name || it.product?.title || it.name || "Item"}
          subtitle={it.product?.description || ""}
          actions={<div className="price-tag">${priceFromProduct(it.product).toFixed(2)}</div>}
        >
          <div className="row">
            <Input
              label="Qty"
              type="number"
              min="1"
              value={it.quantity ?? 1}
              onChange={(e) => updateQty(it, e.target.value)}
            />
            <div className="spacer" />
            <Button variant="ghost" onClick={() => removeItem(it)}>
              Remove
            </Button>
          </div>
        </Card>
      ))}

      {items.length ? (
        <Card title="Summary" actions={<div className="price-tag">${subtotal.toFixed(2)}</div>}>
          <div className="row">
            <Button as="link" to="/" variant="ghost">
              Continue shopping
            </Button>
            <div className="spacer" />
            <Button onClick={onCheckout} disabled={checkout.loading} variant="primary">
              {checkout.loading ? "Placing order…" : "Checkout"}
            </Button>
          </div>
          {checkout.error ? (
            <div className="field-error" role="alert">
              {checkout.error}
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
