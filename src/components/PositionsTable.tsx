"use client";

import { useState } from "react";
import type { Order, OrderItem } from "@/lib/types";
import { formatRubleFromKopecks, formatInt } from "@/lib/money";

type Filter = "all" | "matched" | "pending";

const FILTERS: ReadonlyArray<{ id: Filter; label: string }> = [
  { id: "all", label: "Все" },
  { id: "matched", label: "Подобраны" },
  { id: "pending", label: "Ожидают подбора" }
];

function matchers(order: Order) {
  const counts: Record<Filter, number> = {
    all: order.items.length,
    matched: order.items.filter((item) => item.status === "matched").length,
    pending: order.items.filter((item) => item.status === "pending").length
  };
  return counts;
}

function PendingText({ masked = false }: { masked?: boolean }) {
  return (
    <span className="money-pending">{masked ? "—" : "после подбора"}</span>
  );
}

function Row({ item, masked, partialPreview }: { item: OrderItem; masked: boolean; partialPreview: boolean }) {
  const pending = masked || item.status === "pending";
  return (
    <tr className={pending && !masked ? "row-pending" : undefined}>
      <td className="col-num">{item.id}</td>
      <td>
        <div className="cell-name">{item.clientName}</div>
        {pending ? (
          <div className="row-pending-cell" style={{ marginTop: 6 }}>
            <span className="pending-tag">{masked ? "Ожидает подбора" : partialPreview ? "Отдельным предложением" : "Подбираем товар"}</span>
            <span className="pending-text">
              {masked
                ? "Подбор ещё не начался, товар поставщика и цена появятся после подбора"
                : partialPreview
                  ? "Цена и срок появятся после подбора, в этот счёт позиция не входит"
                  : "Ищем вариант у поставщиков, цену и срок уточним после подбора"}
            </span>
          </div>
        ) : (
          <>
            <span className="supplier-link">
              <span aria-hidden="true">→</span> подобрано
            </span>
            <div className="supplier-name">{item.supplierName}</div>
            <div className="supplier-sku">Артикул {item.supplierSku}</div>
          </>
        )}
      </td>
      <td className="col-qty">
        {formatInt(item.quantity)} {item.unit}
      </td>
      <td className="col-money">{pending ? <PendingText masked={masked} /> : formatRubleFromKopecks(item.unitPriceKopecks as number)}</td>
      <td className="col-money">
        {pending ? <PendingText masked={masked} /> : formatRubleFromKopecks(item.lineTotalKopecks as number)}
      </td>
      <td className="eta-cell">
        {pending ? <PendingText masked={masked} /> : item.shippingEta}
      </td>
    </tr>
  );
}

function Card({ item, masked, partialPreview }: { item: OrderItem; masked: boolean; partialPreview: boolean }) {
  const pending = masked || item.status === "pending";
  return (
    <div
      className={`pos-card ${pending && !masked ? "pos-card-pending" : ""}`}
    >
      <div className="pos-card-head">
        <span className="col-num">Позиция {item.id}</span>
        {pending && (
          <span className="pending-tag">
            {masked ? "Ожидает подбора" : partialPreview ? "Отдельным предложением" : "Подбираем товар"}
          </span>
        )}
      </div>
      <div className="card-name">{item.clientName}</div>
      {!pending && (
        <div className="card-supplier">
          <span className="supplier-link" style={{ marginTop: 0 }}>
            <span aria-hidden="true">→</span> подобрано
          </span>{" "}
          {item.supplierName}
          <span className="supplier-sku">Артикул {item.supplierSku}</span>
        </div>
      )}
      {pending && (
        <div className="card-supplier">
          <span className="pending-text">
            {masked
              ? "Подбор ещё не начался, товар поставщика и цена появятся после подбора"
              : partialPreview
                ? "Цена и срок появятся после подбора, в этот счёт позиция не входит"
                : "Ищем вариант у поставщиков, цену и срок уточним после подбора"}
          </span>
        </div>
      )}
      <div className="card-rows">
        <div className="card-row">
          <span className="card-label">Количество</span>
          <span className="card-value">{formatInt(item.quantity)} {item.unit}</span>
        </div>
        <div className="card-row">
          <span className="card-label">Цена</span>
          <span
            className={`card-value money ${pending ? "pending" : ""}`}
          >
            {pending ? (masked ? "—" : "после подбора") : formatRubleFromKopecks(item.unitPriceKopecks as number)}
          </span>
        </div>
        <div className="card-row">
          <span className="card-label">Сумма</span>
          <span className={`card-value money ${pending ? "pending" : ""}`}>
            {pending ? (masked ? "—" : "после подбора") : formatRubleFromKopecks(item.lineTotalKopecks as number)}
          </span>
        </div>
        <div className="card-row">
          <span className="card-label">Срок</span>
          <span className={`card-value ${pending ? "pending" : ""}`}>
            {pending ? (masked ? "—" : "уточняется") : item.shippingEta}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PositionsTable({
  order,
  masked = false,
  partialPreview = false
}: {
  order: Order;
  masked?: boolean;
  partialPreview?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const baseCounts = matchers(order);
  const counts: Record<Filter, number> = masked
    ? { all: order.items.length, matched: 0, pending: order.items.length }
    : baseCounts;
  const visible = order.items.filter((item) => {
    if (filter === "all") return true;
    if (masked) return filter === "pending";
    if (filter === "matched") return item.status === "matched";
    return item.status === "pending";
  });

  return (
    <div>
      <div
        className="filters"
        role="group"
        aria-label="Фильтры по статусам позиций"
      >
        {FILTERS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className="filter-chip"
            aria-pressed={filter === entry.id}
            onClick={() => setFilter(entry.id)}
          >
            {entry.label}
            <span className="count">{counts[entry.id]}</span>
          </button>
        ))}
      </div>

      <div className="table-wrap" role="region" aria-label="Таблица позиций заявки">
        <table className="order-table">
          <caption style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
            Позиции заявки №853933
          </caption>
          <thead>
            <tr>
              <th scope="col">№</th>
              <th scope="col">Ваша позиция и подобранный товар</th>
              <th scope="col">Кол-во</th>
              <th scope="col" className="col-money">Цена</th>
              <th scope="col" className="col-money">Сумма</th>
              <th scope="col">Срок отгрузки</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <Row key={item.id} item={item} masked={masked} partialPreview={partialPreview} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="cards" role="group" aria-label="Позиции заявки в виде карточек">
        {visible.map((item) => (
          <Card key={item.id} item={item} masked={masked} partialPreview={partialPreview} />
        ))}
      </div>
    </div>
  );
}
