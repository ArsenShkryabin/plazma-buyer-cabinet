import rawOrder from './order.raw.json';
import type { OrderItem, OrderScenario, OrderStageId } from '../types';

export interface StageDefinition {
  id: OrderStageId;
  code: string;
  shortTitle: string;
  title: string;
  subtitle: string;
}

export const ORDER_STAGES: StageDefinition[] = [
  {
    id: 'received',
    code: '01',
    shortTitle: 'Регистрация',
    title: 'Заявка зарегистрирована',
    subtitle: 'Принята в учётную систему',
  },
  {
    id: 'matching',
    code: '02',
    shortTitle: 'Подбор номенклатуры',
    title: 'Идёт подбор товаров',
    subtitle: 'Сопоставление со складом и поставщиками',
  },
  {
    id: 'offer_ready',
    code: '03',
    shortTitle: 'КП и счёт',
    title: 'Предложение сформировано',
    subtitle: 'Спецификация оценена, ожидает оплаты',
  },
  {
    id: 'in_fulfillment',
    code: '04',
    shortTitle: 'Комплектация',
    title: 'Сборка на складе',
    subtitle: 'Резервирование и комплектация партий',
  },
  {
    id: 'shipped',
    code: '05',
    shortTitle: 'Отгрузка',
    title: 'Передано в доставку',
    subtitle: 'Отгружено по ТТН / УПД',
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

const fullMatchedItems: OrderItem[] = baseItems.map((item) =>
  item.id === 10
    ? {
        ...item,
        supplierName: 'Тройник ПВХ косой для наружной канализации DN160/110, 45° SN4',
        supplierSku: 'DEMO-010',
        unitPriceKopecks: 145000,
        lineTotalKopecks: 580000,
        shippingEta: '5-7 рабочих дней после оплаты',
        status: 'matched',
      }
    : item
);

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
  department: 'Дирекция инженерных сетей и комплектации (НВК)',
  note: 'Учебная организация из документа DEMO-853933',
  managerName: 'Алексей Смирнов',
  managerRole: 'Инженер отдела объектной комплектации',
  managerEmail: 'a.smirnov@supplier-demo.example',
  managerPhone: '+7 (495) 000-00-00 (доб. 214)',
};

export const SCENARIOS: Record<OrderStageId, OrderScenario> = {
  received: {
    id: 'received',
    demoLabel: '01 · Принята (0/10)',
    demoShort: 'Принята',
    demoHint: 'Заявка только загружена в учётную систему: номенклатура ещё не сопоставлена, счёт не выставлен.',
    number: rawOrder.number,
    createdAt: '14.04.2026, 09:40',
    updatedAt: '14.04.2026, 09:42',
    stageTimestamps: {
      received: '14.04 · 09:40',
    },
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
      note: 'Формирование PDF-счёта станет доступно после расчёта позиций инженером снабжения.',
    },
    actionBanner: {
      requiresBuyerAction: false,
      badgeText: 'Действий от покупателя не требуется',
      title: 'Заявка зарегистрирована и передана инженеру комплектации',
      description:
        'Система приняла ведомость из 10 позиций (наружная канализация НПВХ DN110–DN160). Инженер сопоставляет ваши наименования со складской матрицей и уточняет сроки поставки.',
      nextStepText:
        'По мере подбора в таблице появятся точные артикулы поставщика, цены, сроки отгрузки и PDF-счёт.',
    },
    auditLog: [
      {
        id: 'ev-1',
        time: '14.04.2026 09:42',
        source: 'Снабжение',
        text: 'Назначен ответственный инженер комплектации: Алексей Смирнов.',
      },
      {
        id: 'ev-0',
        time: '14.04.2026 09:40',
        source: 'ERP / 1С',
        text: 'Входящая заявка №853933 (10 строк) зарегистрирована за контрагентом ООО Учебный покупатель.',
      },
    ],
    items: unassignedItems,
  },

  matching: {
    id: 'matching',
    demoLabel: '02 · Подбор 9/10 (Данные ТЗ)',
    demoShort: '9/10 (ТЗ)',
    demoHint: 'Основной сценарий из order.json: 9 позиций подобрано на 131 786 ₽, поз. №10 в работе, доступен счёт DEMO-853933.',
    isDefaultTrainingData: true,
    number: rawOrder.number,
    createdAt: '14.04.2026, 09:40',
    updatedAt: '14.04.2026, 14:15',
    stageTimestamps: {
      received: '14.04 · 09:40',
      matching: 'В работе с 10:05',
    },
    stage: 'matching',
    paymentStatus: 'unpaid',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: true,
      isPreliminary: true,
      number: rawOrder.invoice.number,
      date: '14.04.2026',
      validUntil: 'до 21.04.2026 включительно',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: rawOrder.invoice.note,
    },
    actionBanner: {
      requiresBuyerAction: true,
      badgeText: 'Решение за покупателем: оплатить 9 готовых позиций или дождаться №10',
      title: 'Подобрано 9 из 10 позиций на сумму 131 786 ₽ — предварительный счёт сформирован',
      description:
        'По позиции №10 («Тройник DN160/110 45°», 4 шт.) инженер ожидает подтверждения цены и квоты с завода-изготовителя. Вы уже можете проверить предложенную номенклатуру и скачать счёт DEMO-853933 на 9 готовых позиций, чтобы зафиксировать резерв.',
      nextStepText:
        'После подбора 10-й позиции итоговая стоимость заявки увеличится — мы выпустим обновлённый счёт или отдельный досчёт на оставшуюся деталь.',
    },
    auditLog: [
      {
        id: 'ev-4',
        time: '14.04.2026 14:15',
        source: 'Биллинг',
        text: 'Сформирован предварительный счёт DEMO-853933 на 9 подобранных позиций (131 786,00 ₽). Позиция №10 не включена в счёт.',
      },
      {
        id: 'ev-3',
        time: '14.04.2026 13:50',
        source: 'Снабжение',
        text: 'Подобраны поз. №8–9 (труба DN160 и обратные клапаны, отгрузка 5–7 р.д.). По поз. №10 (Тройник DN160/110 45°) направлен запрос поставщику.',
      },
      {
        id: 'ev-2',
        time: '14.04.2026 11:20',
        source: 'Снабжение',
        text: 'Сопоставлены складские позиции №1–7 (ПВХ/НПВХ DN110 Sinikon и фасонные части, отгрузка 2–3 р.д.).',
      },
      {
        id: 'ev-1',
        time: '14.04.2026 09:40',
        source: 'ERP / 1С',
        text: 'Входящая заявка №853933 (10 строк) принята в обработку.',
      },
    ],
    items: baseItems,
  },

  offer_ready: {
    id: 'offer_ready',
    demoLabel: '03 · КП готово (10/10)',
    demoShort: 'КП 10/10',
    demoHint: 'Все 10 позиций оценены, сумма зафиксирована, от клиента ожидается согласование и оплата счёта.',
    number: rawOrder.number,
    createdAt: '14.04.2026, 09:40',
    updatedAt: '14.04.2026, 16:30',
    stageTimestamps: {
      received: '14.04 · 09:40',
      matching: '14.04 · 16:25',
      offer_ready: 'Выставлен 16:30',
    },
    stage: 'offer_ready',
    paymentStatus: 'unpaid',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: true,
      isPreliminary: false,
      number: rawOrder.invoice.number,
      date: '14.04.2026',
      validUntil: 'до 21.04.2026 включительно',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: 'В демо-режиме для скачивания прикреплён эталонный учебный файл invoice-demo.pdf.',
    },
    actionBanner: {
      requiresBuyerAction: true,
      badgeText: 'Требуется действие покупателя: оплата счёта',
      title: 'Подбор завершён (10 из 10 позиций) — итоговое предложение готово к оплате',
      description:
        'Все позиции вашей заявки сопоставлены с номенклатурой поставщика, цены и сроки зафиксированы до 21.04.2026. Проверьте спецификацию и передайте счёт в оплату.',
      nextStepText:
        'Скачайте PDF-счёт или перешлите ссылку в бухгалтерию. После отправки платежа вы можете указать номер п/п для мгновенного резерва склада.',
    },
    auditLog: [
      {
        id: 'ev-5',
        time: '14.04.2026 16:30',
        source: 'Снабжение',
        text: 'Подобрана позиция №10 (DEMO-010, 4 шт. × 1 450,00 ₽). Спецификация переведена в статус 10/10.',
      },
      {
        id: 'ev-4',
        time: '14.04.2026 14:15',
        source: 'Биллинг',
        text: 'Выпущен базовый счёт DEMO-853933.',
      },
    ],
    items: fullMatchedItems,
  },

  in_fulfillment: {
    id: 'in_fulfillment',
    demoLabel: '04 · В комплектации',
    demoShort: 'Склад',
    demoHint: 'Счёт оплачен: заказ передан на склад и собирается по двум складским волнам отгрузки.',
    number: rawOrder.number,
    createdAt: '14.04.2026, 09:40',
    updatedAt: '15.04.2026, 11:05',
    stageTimestamps: {
      received: '14.04 · 09:40',
      matching: '14.04 · 16:25',
      offer_ready: '14.04 · 16:30',
      in_fulfillment: 'Сборка с 15.04',
    },
    stage: 'in_fulfillment',
    paymentStatus: 'paid',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: true,
      isPreliminary: false,
      number: rawOrder.invoice.number,
      date: '14.04.2026',
      validUntil: 'Оплачен 15.04.2026',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: rawOrder.invoice.note,
    },
    actionBanner: {
      requiresBuyerAction: false,
      badgeText: 'Оплата зачислена · Действий не требуется',
      title: 'Средства поступили — комплектуем заказ на распределительном складе',
      description:
        'Партия №1 (7 складских позиций DN110) скомплектована и зарезервирована в зоне экспедиции. Партия №2 (труба DN160, обратные клапаны и тройник DN160/110) поступает с центрального терминала для единой отгрузки.',
      nextStepText:
        'За 1 рабочий день до выезда транспорта логист направит уведомление с данными автомобиля и водителя.',
    },
    auditLog: [
      {
        id: 'ev-7',
        time: '15.04.2026 11:05',
        source: 'Логистика',
        text: 'Создано задание на складскую сборку №WH-853933 (региональный терминал «Юг»).',
      },
      {
        id: 'ev-6',
        time: '15.04.2026 10:40',
        source: 'Биллинг',
        text: 'Зафиксирована 100% оплата по банковской выписке.',
      },
    ],
    items: fullMatchedItems,
  },

  shipped: {
    id: 'shipped',
    demoLabel: '05 · Отгружено',
    demoShort: 'Отгружено',
    demoHint: 'Товар отгружен покупателю: указаны номер ТТН, перевозчик и инструкции по приёмке с УПД.',
    number: rawOrder.number,
    createdAt: '14.04.2026, 09:40',
    updatedAt: '20.04.2026, 15:20',
    stageTimestamps: {
      received: '14.04 · 09:40',
      matching: '14.04 · 16:25',
      offer_ready: '14.04 · 16:30',
      in_fulfillment: '15.04 – 20.04',
      shipped: '20.04 · 14:50',
    },
    stage: 'shipped',
    paymentStatus: 'paid',
    currency: 'RUB',
    payer: rawOrder.payer,
    supplier: sharedSupplier,
    invoice: {
      available: true,
      isPreliminary: false,
      number: rawOrder.invoice.number,
      date: '14.04.2026',
      validUntil: 'Оплачен 15.04.2026',
      filename: rawOrder.invoice.filename,
      url: 'materials/invoice-demo.pdf',
      isTraining: rawOrder.invoice.isTraining,
      note: rawOrder.invoice.note,
    },
    actionBanner: {
      requiresBuyerAction: true,
      badgeText: 'Ожидается приёмка на объекте и подписание УПД',
      title: 'Заказ полностью отгружен со склада и следует по адресу доставки',
      description:
        'Все 10 позиций (включая мерные трубы 3000 мм) отправлены единым рейсом. Бумажный комплект УПД (2 экз.) и паспорта качества Sinikon переданы с водителем-экспедитором.',
      nextStepText:
        'При разгрузке сверьте количество мест со спецификацией ниже и передайте подписанный экземпляр УПД экспедитору либо через ЭДО.',
    },
    auditLog: [
      {
        id: 'ev-9',
        time: '20.04.2026 14:50',
        source: 'Логистика',
        text: 'Оформлена отгрузка по ТТН-853933/26. Автомобиль покинул складской терминал.',
      },
      {
        id: 'ev-8',
        time: '19.04.2026 17:10',
        source: 'Логистика',
        text: 'Все 10 позиций объединены в зоне экспедиции, сформирован пакет УПД и сертификатов.',
      },
    ],
    items: fullMatchedItems,
    shipmentTracking: {
      waybillNumber: 'ТТН-853933/26',
      carrier: 'Экспедиция поставщика · Борт 6 м (для труб 3000 мм)',
      shippedAt: '20.04.2026, 14:50',
      warehouse: 'РЦ «Московский-Юг», ворота №4',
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
