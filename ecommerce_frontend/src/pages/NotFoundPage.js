import React from "react";
import { Button, Card } from "../components/ui";

// PUBLIC_INTERFACE
export default function NotFoundPage() {
  /** 404 page. */
  return (
    <div className="stack">
      <Card
        title="404 — Page not found"
        subtitle="That route went into the void."
        actions={<span className="badge badge-warn">LOST SIGNAL</span>}
      >
        <Button as="link" to="/" variant="primary">Go home</Button>
      </Card>
    </div>
  );
}
