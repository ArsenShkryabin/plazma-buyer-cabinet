export type OrderStageId =
  | 'received'
  | 'matching'
  | 'offer_ready'
  | 'in_fulfillment'
  | 'shipped';

export type PaymentStatusId = 'not_billed' | 'unpaid' | 'checking' | 'paid';

export type ItemStatus = 'matched' | 'pending';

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

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface SupplierInfo {
  name: string;
  note: string;
  managerName: string;
  managerRole: string;
  managerEmail: string;
  managerPhone: string;
}

export interface InvoiceInfo {
  available: boolean;
  isPreliminary: boolean;
  number: string;
  date: string;
  validUntil: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface ActionBannerInfo {
  requiresBuyerAction: boolean;
  badgeText: string;
  title: string;
  description: string;
  nextStepText: string;
}

export interface OrderScenario {
  id: OrderStageId;
  demoLabel: string;
  demoHint: string;
  isDefaultTrainingData?: boolean;
  number: string;
  createdAt: string;
  updatedAt: string;
  stage: OrderStageId;
  paymentStatus: PaymentStatusId;
  currency: 'RUB';
  payer: PayerInfo;
  supplier: SupplierInfo;
  invoice: InvoiceInfo;
  actionBanner: ActionBannerInfo;
  items: OrderItem[];
  shipmentTracking?: {
    waybillNumber: string;
    carrier: string;
    shippedAt: string;
  };
}

export interface BuyerMessage {
  id: string;
  createdAt: string;
  author: 'buyer' | 'system';
  itemRef?: number;
  text: string;
}

export interface PaymentReport {
  reportedAt: string;
  paymentOrderNumber: string;
  comment?: string;
}
