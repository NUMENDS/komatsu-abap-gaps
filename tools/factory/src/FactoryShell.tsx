import type { ComponentPropsWithoutRef, ReactNode } from "react";
import "./factory-ui.css";

export function FactoryShell({ title, subtitle, mark, actions, className, children }: {
  title: string;
  subtitle?: string;
  mark?: ReactNode;
  actions?: ReactNode;
  className: string;
  children: ReactNode;
}) {
  return <main className={`factory-app ${className}`}>
    <header className="factory-header">
      <div className="factory-identity">
        {mark}
        <div>
          <p className="factory-brand">KOMATSU / FACTORY</p>
          <h1>{title}</h1>
          {subtitle && <p className="factory-subtitle">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="factory-header-actions">{actions}</div>}
    </header>
    <div className="factory-content">{children}</div>
  </main>;
}

export function FactoryPanel({ className = "", ...props }: ComponentPropsWithoutRef<"section">) {
  return <section className={`factory-panel ${className}`} {...props} />;
}
