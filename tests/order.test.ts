import { describe, expect, it } from "vitest";
import {
  getOrder,
  getMatchedItems,
  getPendingItems,
  calculateMatchedTotalKopecks,
  verifyLineTotals
} from "@/lib/order-repository";
import { formatRubleFromKopecks, formatRubleExactFromKopecks } from "@/lib/money";
import {
  checkProcessingTransitions,
  transitionMatrix,
  canTransitionToProposalReady,
  getDemoStateSpec,
  isKnownDemoState
} from "@/lib/status-machine";
import type { Order } from "@/lib/types";

const order: Order = getOrder();

// Intl ru-RU: группы тысяч через NBSP (U+00A0), символ рубля U+20BD
// (перед символом рубля тоже NBSP). Строим ожидаемые строки явно,
// чтобы не зависеть от того, какой пробел попадёт в исходник.
const NBSP = String.fromCharCode(160);
const RUBLE = String.fromCharCode(8381);
function rublesNoDec(digits: string): string {
  // цифры без разделителей -> ru-RU формат: 131786 -> 131[NBSP]786[NBSP]₽
  const parts = [];
  let rest = digits;
  while (rest.length > 3) {
    parts.unshift(rest.slice(-3));
    rest = rest.slice(0, -3);
  }
  parts.unshift(rest);
  return parts.join(NBSP) + NBSP + RUBLE;
}
function rublesDec(digits: string, dec: string): string {
  let rest = digits;
  const parts = [];
  while (rest.length > 3) {
    parts.unshift(rest.slice(-3));
    rest = rest.slice(0, -3);
  }
  parts.unshift(rest);
  return parts.join(NBSP) + dec + NBSP + RUBLE;
}

describe("Сумма 9 позиций", () => {
  it("равна 13178600 копеек", () => {
    expect(calculateMatchedTotalKopecks(order)).toBe(13178600);
    expect(order.totalKopecks).toBe(13178600);
  });

  it("форматируется как 131 786 руб.", () => {
    expect(formatRubleFromKopecks(order.totalKopecks)).toBe(rublesNoDec("131786"));
  });
});

describe("Позиция 10", () => {
  const pending = getPendingItems(order);

  it("единственная ожидающая и не входит в итог", () => {
    expect(pending).toHaveLength(1);
    expect(pending[0].id).toBe(10);
    expect(pending[0].status).toBe("pending");
    expect(pending[0].unitPriceKopecks).toBeNull();
    expect(pending[0].lineTotalKopecks).toBeNull();
    expect(calculateMatchedTotalKopecks(order)).toBe(13178600);
  });
});

describe("Каждая строка quantity*unitPrice = lineTotal", () => {
  it("все подобранные позиции согласованы", () => {
    const result = verifyLineTotals(order);
    expect(result.valid).toBe(true);
    expect(result.badItemIds).toEqual([]);
    for (const item of getMatchedItems(order)) {
      expect(item.lineTotalKopecks).toBe(
        item.quantity * (item.unitPriceKopecks as number)
      );
    }
  });
});

describe("Форматирование денег", () => {
  it("Intl ru-RU без копеек и с копейками", () => {
    expect(formatRubleFromKopecks(13178600)).toBe(rublesNoDec("131786"));
    expect(formatRubleFromKopecks(152000)).toBe(rublesNoDec("1520"));
    expect(formatRubleFromKopecks(0)).toBe("0" + NBSP + RUBLE);
    expect(formatRubleExactFromKopecks(13178600)).toBe(rublesDec("131786", ",00"));
  });
});

describe("Переходы статусов и запреты", () => {
  const checks = checkProcessingTransitions(order);
  const matrix = transitionMatrix(order);

  it("предложение готово только при 10 из 10", () => {
    expect(canTransitionToProposalReady(order)).toBe(false);
    expect(checks[1].allowed).toBe(false);
    expect(matrix.matching.proposal_ready).toBe(false);
  });

  it("отгрузка без оплаты запрещена", () => {
    expect(order.paymentStatus).toBe("unpaid");
    expect(checks[2].allowed).toBe(false);
    expect(checks[3].allowed).toBe(false);
    expect(matrix.proposal_ready.preparing).toBe(false);
    expect(matrix.preparing.shipped).toBe(false);
  });

  it("назад по обработке ходам нельзя", () => {
    expect(matrix.matching.accepted).toBe(false);
    expect(matrix.shipped.proposal_ready).toBe(false);
  });

  it("демо-состояние с неизвестным значением падает в matching", () => {
    expect(getDemoStateSpec("nope").state).toBe("matching");
    expect(isKnownDemoState("matching")).toBe(true);
    expect(isKnownDemoState("bogus")).toBe(false);
  });
});

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { GET as getOrderRoute } from "@/app/api/order/route";
import { GET as getHealthRoute } from "@/app/api/health/route";

describe("счёт и API", () => {
  it("ссылка на счёт ведёт на реальный PDF в public", () => {
    expect(order.invoice.url).toBe("/invoice-demo.pdf");
    const file = join(process.cwd(), "public", "invoice-demo.pdf");
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file).subarray(0, 4).toString()).toBe("%PDF");
  });

  it("GET /api/order отдаёт заявку с итогом и позицией 10 без цены", async () => {
    const response = getOrderRoute();
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.number).toBe("853933");
    expect(data.totalKopecks).toBe(13178600);
    expect(data.items).toHaveLength(10);
    expect(data.items[9].status).toBe("pending");
    expect(data.items[9].unitPriceKopecks).toBeNull();
  });

  it("GET /api/health отвечает ok", async () => {
    const response = getHealthRoute();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("accepted маскирует счёт, preparing и shipped честно про 9 из 10", () => {
    expect(getDemoStateSpec("accepted").invoiceLocked).toBe(true);
    expect(getDemoStateSpec("accepted").payment).toBe("not_issued");
    expect(getDemoStateSpec("preparing").title).toContain("9 из 10");
    expect(getDemoStateSpec("shipped").title).toContain("9 из 10");
  });
});

describe("частичная отгрузка", () => {
  it("matching в preparing запрещён без выбора покупателя и оплаты", () => {
    const matrix = transitionMatrix(order);
    expect(matrix.matching.preparing).toBe(false);
    expect(matrix.matching.proposal_ready).toBe(false);
  });

  it("matching в preparing разрешён при выборе покупателя и оплате подобранного", () => {
    const matrix = transitionMatrix(order, {
      partialShipmentChoice: true,
      matchedInvoicePaid: true
    });
    expect(matrix.matching.preparing).toBe(true);
    expect(matrix.matching.proposal_ready).toBe(false);
  });
});

describe("матрица переходов, регрессия внешнего аудита", () => {
  it("оплата без выбора покупателя не разрешает частичную отгрузку", () => {
    const matrix = transitionMatrix(order, { matchedInvoicePaid: true });
    expect(matrix.matching.preparing).toBe(false);
  });

  it("выбор покупателя без оплаты не разрешает частичную отгрузку", () => {
    const matrix = transitionMatrix(order, { partialShipmentChoice: true });
    expect(matrix.matching.preparing).toBe(false);
  });
});
