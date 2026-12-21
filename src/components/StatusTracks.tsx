"use client";

import {
  PAYMENT_STEP_LABELS,
  PROCESSING_STEP_LABELS,
  stepIndex,
  stepIndexPaid,
  type PaymentState,
  type ProcessingState
} from "@/lib/status-machine";

function Stepper({
  steps,
  current,
  kind,
  partialShipment = false
}: {
  steps: ReadonlyArray<ProcessingState | PaymentState>;
  current: ProcessingState | PaymentState;
  kind: "processing" | "payment";
  partialShipment?: boolean;
}) {
  const currentIdx =
    kind === "processing"
      ? stepIndex(current as ProcessingState)
      : stepIndexPaid(current as PaymentState);

  return (
    <ol className="stepper">
      {steps.map((step, idx) => {
        const state =
          idx < currentIdx ? "done" : idx === currentIdx ? "current" : "future";
        const label =
          kind === "processing"
            ? partialShipment && step === "matching"
              ? "Подбираем товары, позиция 10 отдельно"
              : partialShipment && step === "proposal_ready"
                ? "Предложение по 9 позициям готово"
                : PROCESSING_STEP_LABELS[step as ProcessingState]
            : PAYMENT_STEP_LABELS[step as PaymentState];
        const badge =
          state === "done" ? "пройдено" : state === "current" ? "сейчас" : "впереди";
        return (
          <li key={step} className={`step-${state}`}>
            <span className="step-marker" aria-hidden="true">
              {state === "done" ? "✓" : idx + 1}
            </span>
            <div className="step-body">
              <div className="step-name">
                {label}
                <span
                  className={`step-badge ${
                    state === "done"
                      ? "badge-done"
                      : state === "current"
                        ? "badge-current"
                        : "badge-future"
                  }`}
                >
                  {badge}
                </span>
              </div>
              {state === "future" && (
                <p className="step-hint">Пока не наступил этот этап.</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function StatusTracks({
  processing,
  payment,
  progressLabel
}: {
  processing: ProcessingState;
  payment: PaymentState;
  progressLabel: string;
}) {
  return (
    <div className="tracks-grid">
      <div className="track-card">
        <div className="track-head">
          <span className="track-tag tag-processing">Обработка заявки</span>
          <span className="lede" style={{ margin: 0, fontSize: 13 }}>
            {progressLabel}
          </span>
        </div>
        <Stepper
          steps={[
            "accepted",
            "matching",
            "proposal_ready",
            "preparing",
            "shipped"
          ]}
          current={processing}
          kind="processing"
          partialShipment={
            processing === "preparing" || processing === "shipped"
          }
        />
        {(processing === "preparing" || processing === "shipped") && (
          <p className="step-hint" style={{ marginTop: 10 }}>
            Частичная отгрузка по выбору покупателя: подобранные 9 позиций
            идут сейчас, позиция 10 отдельным предложением и счётом.
          </p>
        )}
      </div>
      <div className="track-card">
        <div className="track-head">
          <span className="track-tag tag-payment">Оплата</span>
          <span className="lede" style={{ margin: 0, fontSize: 13 }}>
            Оплата не зависит от этапа подбора
          </span>
        </div>
        <Stepper
          steps={["not_issued", "issued_unpaid", "issued_paid"]}
          current={payment}
          kind="payment"
        />
      </div>
    </div>
  );
}
