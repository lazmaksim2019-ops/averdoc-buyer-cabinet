export const DELIVERY_STORAGE_KEY = "averdoc:delivery-choice";

export type DeliveryChoiceValue = "ship_matched_now" | "wait_full_delivery";

export const DELIVERY_CHOICES: ReadonlyArray<{
  value: DeliveryChoiceValue;
  title: string;
  body: string;
}> = [
  {
    value: "ship_matched_now",
    title: "Оплатить подобранные 9 позиций сейчас",
    body: "Подобранное отгрузим по готовности, счёт на позицию 10 придёт отдельным предложением после её подбора."
  },
  {
    value: "wait_full_delivery",
    title: "Дождаться полного подбора и одной поставки",
    body: "Оплата и отгрузка одной поставки после подбора позиции 10. Один счёт на все 10 позиций."
  }
];
