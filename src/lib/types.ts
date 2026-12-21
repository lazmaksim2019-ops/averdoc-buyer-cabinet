export type ItemStatus = "matched" | "pending";

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
}

export type PaymentStatus = "unpaid" | "paid";

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface Order {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

export type ProcessingState =
  | "accepted"
  | "matching"
  | "proposal_ready"
  | "preparing"
  | "shipped";

export type PaymentState = "not_issued" | "issued_unpaid" | "issued_paid";

export type DemoState = "accepted" | "matching" | "preparing" | "shipped";

export type DeliveryChoice = "ship_matched_now" | "wait_full_delivery";

export interface DemoStateSpec {
  state: DemoState;
  processing: ProcessingState;
  payment: PaymentState;
  isPreview: boolean;
  title: string;
  description: string;
  processingNote: string;
  invoiceLocked: boolean;
}
