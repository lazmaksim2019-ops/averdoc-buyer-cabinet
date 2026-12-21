"use client";

import { useEffect, useState } from "react";
import type { Order, DemoState, DemoStateSpec } from "@/lib/types";
import {
  getDemoStateSpec,
  isKnownDemoState,
  PROCESSING_STEP_LABELS,
  PAYMENT_STEP_LABELS,
} from "@/lib/status-machine";
import { getKnownDemoStates } from "@/lib/demo-states";
import { getMatchedItems, getPendingItems } from "@/lib/order-repository";
import { formatInt } from "@/lib/money";
import { InvoiceCard, TotalBlock } from "@/components/InvoiceCard";
import { StatusTracks } from "@/components/StatusTracks";
import { PositionsTable } from "@/components/PositionsTable";
import { DeliveryChoice } from "@/components/DeliveryChoice";

export function HomeClient({
  order,
  initialState
}: {
  order: Order;
  initialState?: string;
}) {
  const specs = getKnownDemoStates(order);
  const [state, setState] = useState<DemoState>(
    initialState && isKnownDemoState(initialState) ? initialState : "matching"
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (state === "matching") {
      url.searchParams.delete("state");
    } else {
      url.searchParams.set("state", state);
    }
    window.history.replaceState(null, "", url.toString());
  }, [state]);

  const spec = getDemoStateSpec(state);
  const masked = state === "accepted";
  const matched = getMatchedItems(order);
  const pending = getPendingItems(order);
  const shownMatched = masked ? 0 : matched.length;

  return (
    <main className="page">
      <div className="sheet">
        <section className="section">
          <h1>Заявка №853933</h1>
          <p className="lede">{spec.title}. {spec.description}</p>
        </section>

        <section className="section" aria-label="Текущий статус и счёт">
          <div className="hero-grid">
            <div className="hero-left">
              <p className="next-label">{PROCESSING_STEP_LABELS[spec.processing]}</p>
              <div className="progress-row">
                <span
                  className="progress-big"
                  role="img"
                  aria-label={`Подобрано позиций ${shownMatched} из ${order.items.length}`}
                >
                  {shownMatched} из {order.items.length}
                </span>
                <span className="progress-total">позиций подобрано</span>
              </div>
              <div
                className="progress-bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={order.items.length}
                aria-valuenow={shownMatched}
                aria-label="Прогресс подбора позиций"
              >
                <span
                  style={{
                    width: `${(shownMatched / order.items.length) * 100}%`
                  }}
                />
              </div>
              <div className="status-note">
                <p>{spec.processingNote}</p>
              </div>
              {masked ? (
                <div className="lede" style={{ marginTop: 12, fontSize: 13.5 }}>
                  Все {formatInt(order.items.length)} позиций ожидают подбора.
                </div>
              ) : (
                pending.length > 0 && (
                  <div className="lede" style={{ marginTop: 12, fontSize: 13.5 }}>
                    {spec.state === "preparing" || spec.state === "shipped"
                      ? `Позиция №${pending.map((item) => item.id).join(", ")} идёт отдельным предложением после подбора.`
                      : `Ожидает подбора: ${formatInt(pending.length)} позиция, №${pending.map((item) => item.id).join(", ")}.`}
                  </div>
                )
              )}
            </div>
            <InvoiceCard
              order={order}
              payment={spec.payment}
              locked={spec.invoiceLocked}
              lockReason={
                spec.invoiceLocked
                  ? "Подбор товаров ещё не начался. Счёт и цены появятся после подбора товаров."
                  : null
              }
            />
          </div>
        </section>

        <section className="section">
          <h2>Этапы заявки и оплаты</h2>
          <StatusTracks
            processing={spec.processing}
            payment={spec.payment}
            progressLabel={`${formatInt(shownMatched)} из ${formatInt(order.items.length)} подобрано`}
          />
        </section>

        <DeliveryChoiceSection order={order} spec={spec} />

        {!masked && <ShipmentTimeline order={order} />}

        <PayerSection order={order} />

        <section className="section" aria-labelledby="positions-heading">
          <div className="section-card">
            <h2 id="positions-heading">Товарные позиции</h2>
            <PositionsTable
              order={order}
              masked={masked}
              partialPreview={
                spec.state === "preparing" || spec.state === "shipped"
              }
            />
            <TotalBlock order={order} masked={masked} />
          </div>
        </section>

        <section className="section">
          <DemoStateBlock specs={specs} active={state} onChange={setState} />
        </section>
      </div>
    </main>
  );
}

function PayerSection({ order }: { order: Order }) {
  const { payer } = order;
  return (
    <section className="section section-card" aria-labelledby="payer-heading">
      <h2 id="payer-heading">Реквизиты плательщика</h2>
      <dl className="payer-grid">
        <div className="payer-field">
          <dt>Плательщик</dt>
          <dd>{payer.name}</dd>
        </div>
        <div className="payer-field">
          <dt>ИНН</dt>
          <dd className="font-mono">{payer.inn}</dd>
        </div>
        <div className="payer-field">
          <dt>КПП</dt>
          <dd className="font-mono">{payer.kpp}</dd>
        </div>
        <div className="payer-field">
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div className="payer-field">
          <dt>E-mail</dt>
          <dd>{payer.email}</dd>
        </div>
        <div className="payer-field">
          <div className="payer-note">{payer.note}</div>
        </div>
      </dl>
    </section>
  );
}

function DeliveryChoiceSection({
  order,
  spec
}: {
  order: Order;
  spec: DemoStateSpec;
}) {
  const pending = getPendingItems(order);
  const showChoice = pending.length > 0 && spec.state === "matching";
  return (
    <section className="section section-card" aria-labelledby="action-heading">
      <h2 id="action-heading">Что нужно от вас сейчас</h2>
      <p className="lede" style={{ fontSize: 14 }}>
        {showChoice
          ? "Счёт уже выставлен на 9 позиций, которые подобраны. Позиция 10 ещё в подборе. Выберите, как удобнее получить поставку:"
          : spec.state === "accepted"
            ? "Сейчас от вас ничего не требуется. Способ поставки выберете, когда подберём товары и выставим счёт."
            : spec.state === "shipped"
              ? "Сейчас от вас ничего не требуется: подобранные 9 позиций отгружены, позиция 10 придёт отдельным предложением и счётом."
              : "Сейчас от вас ничего не требуется: подобранные 9 позиций готовим к отгрузке по выбранному способу поставки, позиция 10 отдельным предложением."}
      </p>
      {showChoice ? (
        <DeliveryChoice />
      ) : (
        <p className="status-note" style={{ marginTop: 10 }}>
          Мы сообщим, когда понадобится ваше решение.
        </p>
      )}
    </section>
  );
}

function DemoStateBlock({
  specs,
  active,
  onChange
}: {
  specs: ReadonlyArray<{
    state: DemoState;
    title: string;
    isPreview: boolean;
    isCurrent: boolean;
  }>;
  active: DemoState;
  onChange: (state: DemoState) => void;
}) {
  return (
    <div
      className="demo-panel"
      role="group"
      aria-label="Демонстрация состояний кабинета"
    >
      <h2>Демонстрация состояний</h2>
      <p className="lede" style={{ margin: "0 0 2px" }}>
        Переключатель для оценки того, как интерфейс выглядит на разных этапах
        заявки. Реальные данные показываются в состоянии «Подбираем товары»,
        остальные состояния это предпросмотр и не выдумывают цену позиции 10.
      </p>
      <div className="demo-states">
        {specs.map((entry) => (
          <span className="demo-radio" key={entry.state}>
            <input
              type="radio"
              name="demo-state"
              id={`demo-${entry.state}`}
              checked={active === entry.state}
              onChange={() => onChange(entry.state)}
            />
            <label htmlFor={`demo-${entry.state}`}>
              {entry.title}
              {entry.isCurrent && (
                <span
                  className="current-mark"
                  aria-label="Текущее состояние заявки"
                >
                  сейчас
                </span>
              )}
            </label>
          </span>
        ))}
      </div>
      <p className="demo-hint">
        Каждое состояние открывается и прямой ссылкой с параметром ?state=.
      </p>
    </div>
  );
}

function ShipmentTimeline({ order }: { order: Order }) {
  const matchedItems = getMatchedItems(order);
  const pendingItems = getPendingItems(order);
  const groups = new Map<string, number>();
  for (const item of matchedItems) {
    const eta = item.shippingEta ?? "срок уточняется";
    groups.set(eta, (groups.get(eta) ?? 0) + 1);
  }
  const max = Math.max(...Array.from(groups.values()), 1);
  return (
    <section className="section section-card" aria-labelledby="shipment-heading">
      <h2 id="shipment-heading">Сроки отгрузки</h2>
      <p className="lede" style={{ fontSize: 14 }}>
        Подобранные позиции отгружаются двумя волнами после оплаты счёта.
      </p>
      <div className="shipment-groups">
        {Array.from(groups.entries()).map(([eta, count]) => (
          <div className="shipment-row" key={eta}>
            <span className="shipment-eta">{eta}</span>
            <span className="shipment-bar" aria-hidden="true">
              <span style={{ width: `${(count / max) * 100}%` }} />
            </span>
            <span className="shipment-count">
              {formatInt(count)} {count === 1 ? "позиция" : "позиций"}
            </span>
          </div>
        ))}
        {pendingItems.length > 0 && (
          <div className="shipment-row shipment-row-pending">
            <span className="shipment-eta">
              Позиция №{pendingItems.map((item) => item.id).join(", ")}
            </span>
            <span className="shipment-bar" aria-hidden="true">
              <span style={{ width: "12%" }} />
            </span>
            <span className="shipment-count">срок после подбора</span>
          </div>
        )}
      </div>
    </section>
  );
}
