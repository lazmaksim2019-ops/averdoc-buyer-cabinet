import type { ReactNode } from "react";

export function TopBar() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <span className="brand">Кабинет покупателя, AverDoc</span>
        <span className="order-badge">
          Заявка <strong>853933</strong>
        </span>
        <span className="training-tag">Учебные данные</span>
      </div>
    </header>
  );
}

export function Sheet({ children }: { children: ReactNode }) {
  return <div className="sheet">{children}</div>;
}
