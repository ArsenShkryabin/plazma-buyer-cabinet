import rawOrder from './order.raw.json';
import type { OrderItem, OrderScenario, OrderStageId } from '../types';

export interface StageDefinition {
  id: OrderStageId;
  shortTitle: string;
  title: string;
  subtitle: string;
}

export const ORDER_STAGES: StageDefinition[] = [
  {
    id: 'received',
    shortTitle: 'Принята',
    title: 'Заявка принята',
    subtitle: 'Зарегистрирована в учётной системе',
  },
  {
    id: 'matching',
    shortTitle: 'Подбор товаров',
    title: 'Идёт подбор товаров',
    subtitle: 'Сопоставляем позиции с номенклатурой',
  },
  {
    id: 'offer_ready',
    shortTitle: 'Счёт и предложение',
    title: 'Предложение готово',
    subtitle: 'Все позиции оценены, ждём оплату',
  },
  {
    id: 'in_fulfillment',
    shortTitle: 'Комплектация',
    title: 'Готовится к отгрузке',
    subtitle: 'Сборка и резерв на складе',
  },
  {
    id: 'shipped',
    shortTitle: 'Отгружено',
    title: 'Заказ отгружен',
    subtitle: 'Передан в доставку / выдан',
  },
];

const baseItems: OrderItem[] = rawOrder.items.map((item) => ({
  id: item.id,
  clientName: item.clientName,
  supplierName: item.supplierName,
  supplierSku: item.supplierSku,
  quantity: item.quantity,
  unit: item.unit,
  unitPriceKopecks: item.unitPriceKopecks,
  lineTotalKopecks: item.lineTotalKopecks,
  shippingEta: item.shippingEta,
  status: item.status === 'matched' ? 'matched' : 'pending',
}));

// Полный список 10/10 для демонстрации следующих этапов (offer_ready / in_fulfillment / shipped)
const fullMatchedItems: OrderItem[] = baseItems.map((item) =>
  item.id === 10
    ? {
        ...item,
        supplierName: 'Тройник ПВХ косой для наружной канализации DN160/110, 45° (SN4)',
        supplierSku: 'DEMO-010',
        unitPriceKopecks: 145000,
        lineTotalKopecks: 580000,
        shippingEta: '5-7 рабочих дней после оплаты',
        status: 'matched',
      }
    : item
);

// Начальное состояние 0/10 для демонстрации только что поступившей заявки (received)
const unassignedItems: OrderItem[] = baseItems.map((item) => ({
  ...item,
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
  status: 'pending',
}));

const sharedSupplier = {
  name: 'ООО Учебный поставщик',
  note: 'Вымышленная организация (из учебного счёта DEMO-853933)',
  managerName: 'Алексей Смирнов',
  managerRole: 'Ведущий специалист отдела комплектации',
  managerEmail: 'sales-demo@example.com',
  managerPhone: '+7 (495) 000-00-00',
};

export const SCENARIOS: Record<OrderStageId, OrderScenario> = {
  received: {
    id: 'received',
    demoLabel: '1. Заявка принята (0/10)',
    demoHint: 'Только поступила в систему: подбор ещё не начат, счёт не сформирован.',
    number: rawOrder.number,
    createdAt: '14 апреля 2026, 09:40',
    updatedAt: '14 апреля 2026, 09:42',
    stage: 'received',
    paymentStatus: 'not_billed',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: false,
      isPreliminary: false,
      number: rawOrder.invoice.number,
      date: '—',
      validUntil: '—',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: 'Счёт появится автоматически после подбора и оценки товарных позиций.',
    },
    actionBanner: {
      requiresBuyerAction: false,
      badgeText: 'Действий от вас не требуется',
      title: 'Мы получили вашу заявку и передали её в отдел снабжения',
      description:
        'Специалист проверяет наличие на складах и подбирает точные аналоги из номенклатуры поставщиков по всем 10 позициям.',
      nextStepText: 'Как только позиции будут оценены, здесь появятся цены, сроки отгрузки и PDF-счёт.',
    },
    items: unassignedItems,
  },

  matching: {
    id: 'matching',
    demoLabel: '2. Подбор 9 из 10 (Учебные данные ТЗ)',
    demoHint: 'Базовый сценарий из order.json: 9 позиций на 131 786 ₽ + 1 в подборе, доступен учебный счёт.',
    isDefaultTrainingData: true,
    number: rawOrder.number,
    createdAt: '14 апреля 2026, 09:40',
    updatedAt: '14 апреля 2026, 14:15',
    stage: 'matching',
    paymentStatus: 'unpaid',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: true,
      isPreliminary: true,
      number: rawOrder.invoice.number,
      date: '14 апреля 2026',
      validUntil: '21 апреля 2026',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: rawOrder.invoice.note,
    },
    actionBanner: {
      requiresBuyerAction: true,
      badgeText: 'Можно скачать счёт или дождаться 10-й позиции',
      title: 'Подобрано 9 из 10 позиций — предварительный счёт на 131 786 ₽ готов',
      description:
        'По позиции №10 («Тройник DN160/110 45°», 4 шт.) менеджер уточняет наличие и цену у поставщика. Вы уже можете проверить предложенные товары и скачать счёт на 9 готовых позиций либо дождаться полного расчёта.',
      nextStepText:
        'После подбора оставшейся позиции итоговая сумма заявки увеличится, и мы обновим предложение.',
    },
    items: baseItems,
  },

  offer_ready: {
    id: 'offer_ready',
    demoLabel: '3. Предложение готово (10/10)',
    demoHint: 'Все 10 позиций подобраны, итоговая сумма зафиксирована, ожидается оплата покупателя.',
    number: rawOrder.number,
    createdAt: '14 апреля 2026, 09:40',
    updatedAt: '14 апреля 2026, 16:30',
    stage: 'offer_ready',
    paymentStatus: 'unpaid',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: true,
      isPreliminary: false,
      number: rawOrder.invoice.number,
      date: '14 апреля 2026',
      validUntil: '21 апреля 2026',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: 'В демо-режиме скачивается приложенный учебный файл invoice-demo.pdf.',
    },
    actionBanner: {
      requiresBuyerAction: true,
      badgeText: 'Требуется ваше действие: проверьте и оплатите счёт',
      title: 'Все 10 позиций подобраны — коммерческое предложение полностью готово',
      description:
        'Проверьте соответствие предложенных товаров вашей заявке и сроки отгрузки. Резерв цен и складских остатков действует до 21 апреля 2026.',
      nextStepText:
        'Скачайте PDF-счёт, передайте его в бухгалтерию и при желании нажмите «Сообщить об оплате» для ускорения резерва.',
    },
    items: fullMatchedItems,
  },

  in_fulfillment: {
    id: 'in_fulfillment',
    demoLabel: '4. Оплачено / В комплектации',
    demoHint: 'Оплата поступила: заказ передан на склад и готовится к отгрузке по срокам партий.',
    number: rawOrder.number,
    createdAt: '14 апреля 2026, 09:40',
    updatedAt: '15 апреля 2026, 11:05',
    stage: 'in_fulfillment',
    paymentStatus: 'paid',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: true,
      isPreliminary: false,
      number: rawOrder.invoice.number,
      date: '14 апреля 2026',
      validUntil: 'Оплачен 15 апреля 2026',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: rawOrder.invoice.note,
    },
    actionBanner: {
      requiresBuyerAction: false,
      badgeText: 'Оплата получена · Действий не требуется',
      title: 'Оплата зачислена — комплектуем ваш заказ на складе',
      description:
        '7 позиций со склада отгружаются в течение 2–3 рабочих дней, 3 заказные позиции (DN160 и обратные клапаны) поступят на центральный склад в течение 5–7 рабочих дней.',
      nextStepText: 'Перед отгрузкой менеджер свяжется с вами для подтверждения адреса и времени приёмки.',
    },
    items: fullMatchedItems,
  },

  shipped: {
    id: 'shipped',
    demoLabel: '5. Заказ отгружен',
    demoHint: 'Финальный этап: товары отгружены, доступны данные накладной и закрывающие документы.',
    number: rawOrder.number,
    createdAt: '14 апреля 2026, 09:40',
    updatedAt: '20 апреля 2026, 15:20',
    stage: 'shipped',
    paymentStatus: 'paid',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: true,
      isPreliminary: false,
      number: rawOrder.invoice.number,
      date: '14 апреля 2026',
      validUntil: 'Оплачен 15 апреля 2026',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: rawOrder.invoice.note,
    },
    actionBanner: {
      requiresBuyerAction: true,
      badgeText: 'Ожидается приёмка товара',
      title: 'Заказ полностью скомплектован и передан в транспортную службу',
      description:
        'Все 10 позиций отгружены одной машиной. Оригиналы УПД и паспорта качества на трубы ПВХ переданы с водителем-экспедитором.',
      nextStepText: 'При приёмке проверьте комплектность по спецификации и подпишите УПД.',
    },
    items: fullMatchedItems,
    shipmentTracking: {
      waybillNumber: 'ТТН-853933/26',
      carrier: 'Служба доставки поставщика (бортовой транспорт 6 м)',
      shippedAt: '20 апреля 2026, 14:50',
    },
  },
};

export const DEFAULT_STAGE: OrderStageId = 'matching';

export function isValidStageId(value: string | null): value is OrderStageId {
  return (
    value === 'received' ||
    value === 'matching' ||
    value === 'offer_ready' ||
    value === 'in_fulfillment' ||
    value === 'shipped'
  );
}
