import type { Order, OrderItem } from "./types";
import orderData from "@/data/order.json";

export function getOrder(): Order {
  return orderData as unknown as Order;
}

export function getMatchedItems(order: Order): OrderItem[] {
  return order.items.filter((item) => item.status === "matched");
}

export function getPendingItems(order: Order): OrderItem[] {
  return order.items.filter((item) => item.status === "pending");
}

export function calculateMatchedTotalKopecks(order: Order): number {
  return getMatchedItems(order).reduce(
    (sum, item) => sum + (item.lineTotalKopecks ?? 0),
    0
  );
}

export function verifyLineTotals(order: Order): {
  valid: boolean;
  badItemIds: number[];
} {
  const badItemIds: number[] = [];
  for (const item of order.items) {
    if (item.status === "pending") {
      continue;
    }
    const expected = (item.quantity * (item.unitPriceKopecks ?? 0)) | 0;
    if (item.lineTotalKopecks !== expected) {
      badItemIds.push(item.id);
    }
  }
  return { valid: badItemIds.length === 0, badItemIds };
}
