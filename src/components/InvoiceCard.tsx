import { getMatchedItems, getPendingItems } from "@/lib/order-repository";
import { formatRubleFromKopecks, formatInt } from "@/lib/money";
import type { Order, OrderItem, PaymentState } from "@/lib/types";

export function InvoiceCard({
  order,
  locked,
  lockReason,
  payment
}: {
  order: Order;
  locked: boolean;
  lockReason: string | null;
  payment: PaymentState;
}) {
  const totalKopecks = getMatchedItems(order).reduce(
    (sum, item) => sum + (item.lineTotalKopecks ?? 0),
    0
  );
  const matchedCount = getMatchedItems(order).length;
  const unpaid = payment !== "issued_paid";

  return (
    <div className="hero-right invoice-card" role="region" aria-labelledby="invoice-heading">
      <p className="next-label" id="invoice-heading">
        Оплата
      </p>
      <div className="invoice-number">
        {locked ? "Счёт ещё не выставлен" : order.invoice.number}
      </div>
      {!locked && (
        <div className="pay-status">
          <span className={unpaid ? "dot" : "dot dot-green"} aria-hidden="true" />
          {unpaid ? "Не оплачено" : "Оплачено"}
        </div>
      )}

      {locked && lockReason ? (
        <div className="invoice-locked">
          {lockReason}
        </div>
      ) : (
        <>
          <div
            className="invoice-total"
            aria-label={`Сумма счёта ${formatRubleFromKopecks(totalKopecks)}`}
          >
            {formatRubleFromKopecks(totalKopecks)}
          </div>
          <p className="invoice-total-caption">
            по {formatInt(matchedCount)} подобранным позициям, счёт{" "}
            {order.invoice.number}
          </p>
          <a
            className="btn-primary"
            href={order.invoice.url}
            download={order.invoice.filename}
          >
            Скачать счёт PDF
          </a>
        </>
      )}

      {!locked && <p className="invoice-note">{order.invoice.note}</p>}
    </div>
  );
}

export function TotalBlock({
  order,
  masked = false
}: {
  order: Order;
  masked?: boolean;
}) {
  const pendingCount = getPendingItems(order).length;
  if (masked) {
    return (
      <div className="total-block">
        <div className="total-line">
          <span className="total-caption">Итого</span>
          <span className="total-value">после подбора</span>
        </div>
        <p className="total-note">
          Цены и итог появятся, когда подберём товары.
          До этого момента платить нечего и счёт не выставляется.
        </p>
      </div>
    );
  }

  return (
    <div className="total-block">
      <div className="total-line">
        <span className="total-caption">
          Итого по подобранным позициям
        </span>
        <span className="total-value">
          {formatRubleFromKopecks(order.totalKopecks)}
        </span>
      </div>
      <p className="total-note">
        Итог предварительный: в него входят только {formatInt(getMatchedItems(order).length)} подобранных
        позиций. Когда будет подобрана позиция 10, итог изменится, и счёт
        будет скорректирован или дополнен новым.
        {pendingCount > 0
          ? " Позиция 10 пока без цены и в итог не входит."
          : ""}
      </p>
    </div>
  );
}

export type { OrderItem };
