import React from "react";
import { Link } from "react-router-dom";

// PUBLIC_INTERFACE
export function Button({ as = "button", variant = "primary", size = "md", className = "", ...props }) {
  /** Retro button with variants. Supports as="button" | "link". */
  const classes = `btn btn-${variant} btn-${size} ${className}`.trim();
  if (as === "link") {
    return <Link className={classes} {...props} />;
  }
  return <button className={classes} {...props} />;
}

// PUBLIC_INTERFACE
export function Input({ label, error, className = "", ...props }) {
  /** Labeled input with retro styling and inline error. */
  const id = props.id || props.name;
  return (
    <div className={`field ${className}`.trim()}>
      {label ? (
        <label className="label" htmlFor={id}>
          {label}
        </label>
      ) : null}
      <input className="input" id={id} {...props} />
      {error ? <div className="field-error" role="alert">{error}</div> : null}
    </div>
  );
}

// PUBLIC_INTERFACE
export function Card({ title, subtitle, actions, children, className = "" }) {
  /** Simple card container. */
  return (
    <section className={`card ${className}`.trim()}>
      {title || subtitle || actions ? (
        <header className="card-header">
          <div>
            {title ? <h2 className="card-title">{title}</h2> : null}
            {subtitle ? <p className="card-subtitle">{subtitle}</p> : null}
          </div>
          {actions ? <div className="card-actions">{actions}</div> : null}
        </header>
      ) : null}
      <div className="card-body">{children}</div>
    </section>
  );
}

// PUBLIC_INTERFACE
export function Badge({ children, tone = "info" }) {
  /** Small badge/pill indicator. */
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

// PUBLIC_INTERFACE
export function EmptyState({ title, description, action }) {
  /** Empty-state panel used when lists are empty. */
  return (
    <div className="empty">
      <div className="empty-inner">
        <h3 className="empty-title">{title}</h3>
        {description ? <p className="empty-desc">{description}</p> : null}
        {action ? <div className="empty-action">{action}</div> : null}
      </div>
    </div>
  );
}
