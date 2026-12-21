import type {
  DemoState,
  DemoStateSpec,
  Order,
  PaymentState,
  ProcessingState
} from "./types";

export type {
  DemoState,
  DemoStateSpec,
  Order,
  PaymentState,
  ProcessingState
};

export const PROCESSING_STEPS: ProcessingState[] = [
  "accepted",
  "matching",
  "proposal_ready",
  "preparing",
  "shipped"
];

export const PAYMENT_STEPS: PaymentState[] = [
  "not_issued",
  "issued_unpaid",
  "issued_paid"
];

export const PROCESSING_STEP_LABELS: Record<ProcessingState, string> = {
  accepted: "Заявка принята",
  matching: "Подбираем товары",
  proposal_ready: "Предложение готово",
  preparing: "Готовим к отгрузке",
  shipped: "Отгружено"
};

export const PAYMENT_STEP_LABELS: Record<PaymentState, string> = {
  not_issued: "Счёт будет выставлен",
  issued_unpaid: "Счёт выставлен, ждёт оплаты",
  issued_paid: "Оплачено"
};

export function stepIndex(state: ProcessingState): number {
  return PROCESSING_STEPS.indexOf(state);
}

export function stepIndexPaid(state: PaymentState): number {
  return PAYMENT_STEPS.indexOf(state);
}

export interface ProcessingTransition {
  from: ProcessingState;
  to: ProcessingState;
  allowed: boolean;
  reason: string;
}

export function canTransitionToProposalReady(order: Order): boolean {
  return order.items.every((item) => item.status === "matched");
}

export interface TransitionOptions {
  // Покупатель явно выбрал отгружать подобранное, не дожидаясь полного подбора.
  partialShipmentChoice?: boolean;
  // Счёт за подобранные позиции оплачен.
  matchedInvoicePaid?: boolean;
}

export function checkProcessingTransitions(
  order: Order,
  options: TransitionOptions = {}
): ProcessingTransition[] {
  const allMatched = canTransitionToProposalReady(order);
  const paid = order.paymentStatus === "paid" || options.matchedInvoicePaid === true;
  const partialAllowed =
    options.partialShipmentChoice === true && paid && !allMatched;
  return [
    {
      from: "accepted",
      to: "matching",
      allowed: true,
      reason: "Начало подбора товаров, допустимо сразу после принятия заявки."
    },
    {
      from: "matching",
      to: "proposal_ready",
      allowed: allMatched,
      reason: allMatched
        ? "Все 10 позиций подобраны, предложение можно подготовить."
        : "Не все позиции подобраны (9 из 10), в готовое предложение не перейти."
    },
    {
      from: "matching",
      to: "preparing",
      allowed: partialAllowed,
      reason: partialAllowed
        ? "Частичная отгрузка: покупатель выбрал отгружать подобранные позиции, счёт за них оплачен, неподобранная позиция идёт отдельным предложением."
        : "Частичная отгрузка возможна только по явному выбору покупателя и после оплаты счёта за подобранные позиции."
    },
    {
      from: "proposal_ready",
      to: "preparing",
      allowed: paid,
      reason: paid
        ? "Счёт оплачен, подготовку к отгрузке можно начать."
        : "Счёт не оплачен, к отгрузке не готовимся."
    },
    {
      from: "preparing",
      to: "shipped",
      allowed: paid,
      reason: paid
        ? "После оплаты и подготовки отгрузка возможна."
        : "Без оплаты отгрузка не происходит."
    }
  ];
}

export function transitionMatrix(
  order: Order,
  options: TransitionOptions = {}
): Record<ProcessingState, Record<ProcessingState, boolean>> {
  const checks = checkProcessingTransitions(order, options);
  const matrix: Record<ProcessingState, Record<ProcessingState, boolean>> = {
    accepted: {
      accepted: true,
      matching: checks[0].allowed,
      proposal_ready: false,
      preparing: false,
      shipped: false
    },
    matching: {
      accepted: false,
      matching: true,
      proposal_ready: checks[1].allowed,
      preparing: checks[2].allowed,
      shipped: false
    },
    proposal_ready: {
      accepted: false,
      matching: false,
      proposal_ready: true,
      preparing: checks[3].allowed,
      shipped: false
    },
    preparing: {
      accepted: false,
      matching: false,
      proposal_ready: false,
      preparing: true,
      shipped: checks[4].allowed
    },
    shipped: {
      accepted: false,
      matching: false,
      proposal_ready: false,
      preparing: false,
      shipped: true
    }
  };
  return matrix;
}

export function getDemoStateSpec(state: string): DemoStateSpec {
  switch (state) {
    case "accepted":
      return {
        state: "accepted",
        processing: "accepted",
        payment: "not_issued",
        isPreview: true,
        title: "Заявка принята",
        description:
          "Подбор товаров ещё не начался. Цены, предложение и счёт появятся после подбора товаров.",
        processingNote:
          "Что происходит: заявка передана в работу. Дальше: подбираем товары, готовим предложение и счёт.",
        invoiceLocked: true
      };
    case "matching":
      return {
        state: "matching",
        processing: "matching",
        payment: "issued_unpaid",
        isPreview: false,
        title: "Подбираем товары",
        description:
          "Девять позиций подобраны и оценены, одна ожидает подбора. Счёт выставлен на 9 позиций, не оплачен.",
        processingNote:
          "Что происходит: подобрали 9 из 10 позиций, по ним выставлен счёт. Дальше: подбор позиции 10, затем предложение по ней и отгрузка.",
        invoiceLocked: false
      };
    case "preparing":
      return {
        state: "preparing",
        processing: "preparing",
        payment: "issued_paid",
        isPreview: true,
        title: "Оплачено, готовим к отгрузке 9 из 10",
        description:
          "Счёт за подобранные позиции оплачен, готовим их к отгрузке по выбору покупателя. Позиция 10 идёт отдельным предложением.",
        processingNote:
          "Предпросмотр будущего этапа. Сейчас заявка на этапе подбора товаров, счёт не оплачен.",
        invoiceLocked: false
      };
    case "shipped":
      return {
        state: "shipped",
        processing: "shipped",
        payment: "issued_paid",
        isPreview: true,
        title: "Отгружено 9 из 10",
        description:
          "Подобранные позиции отгружены по выбору покупателя. Позиция 10 будет идти отдельным предложением и счётом.",
        processingNote:
          "Предпросмотр будущего этапа. Сейчас заявка на этапе подбора товаров, счёт не оплачен.",
        invoiceLocked: false
      };
    default:
      return getDemoStateSpec("matching");
  }
}

export function isKnownDemoState(state: string): state is DemoState {
  return (
    state === "accepted" ||
    state === "matching" ||
    state === "preparing" ||
    state === "shipped"
  );
}
