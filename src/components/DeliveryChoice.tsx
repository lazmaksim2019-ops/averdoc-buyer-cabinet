"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DELIVERY_CHOICES,
  DELIVERY_STORAGE_KEY,
  type DeliveryChoiceValue
} from "@/lib/delivery-choice";

export function DeliveryChoice() {
  const [choice, setChoice] = useState<DeliveryChoiceValue | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(DELIVERY_STORAGE_KEY);
      if (
        saved === "ship_matched_now" ||
        saved === "wait_full_delivery"
      ) {
        setChoice(saved);
        setConfirmed(true);
      }
    } catch {
      /* localStorage недоступен, используем значение по умолчанию */
    }
  }, []);

  const [saved, setSaved] = useState(true);
  const pick = useCallback((value: DeliveryChoiceValue) => {
    setChoice(value);
    setConfirmed(true);
    try {
      window.localStorage.setItem(DELIVERY_STORAGE_KEY, value);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, []);

  const activeChoice = DELIVERY_CHOICES.find(
    (entry) => entry.value === choice
  );

  return (
    <div>
      <fieldset
        style={{ border: "none", padding: 0, margin: 0 }}
        aria-label="Выбор способа поставки"
      >
        <legend
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "var(--ink-faint)",
            marginBottom: 4
          }}
        >
          Как отгружаем
        </legend>
        <div className="choices">
          {DELIVERY_CHOICES.map((entry) => (
            <div className="choice" key={entry.value}>
              <input
                type="radio"
                id={`delivery-${entry.value}`}
                name="delivery-choice"
                value={entry.value}
                checked={choice === entry.value}
                onChange={() => pick(entry.value)}
              />
            <label className="choice-box" htmlFor={`delivery-${entry.value}`}>
              <span className="choice-title">
                {entry.title}
              </span>
              <span className="choice-body">{entry.body}</span>
            </label>
            </div>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite">
        <p className="choice-confirm">
          {confirmed && activeChoice ? (
            <>
              Выбрано: <strong>{activeChoice.title}</strong>.{" "}
              {saved
                ? "Выбор сохранён и переживёт перезагрузку страницы."
                : "Выбор действует на этой странице, сохранить в браузере не удалось."}
            </>
          ) : (
            "Выберите способ поставки, чтобы зафиксировать решение."
          )}
        </p>
      </div>
    </div>
  );
}
