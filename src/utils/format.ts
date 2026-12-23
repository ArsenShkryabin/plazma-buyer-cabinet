import type { OrderItem } from '../types';

export interface OrderMetrics {
  totalCount: number;
  matchedCount: number;
  pendingCount: number;
  matchedTotalKopecks: number;
  hasPendingItems: boolean;
  progressPercent: number;
  shippingGroups: Array<{ eta: string; count: number }>;
}

/**
 * Динамический расчёт показателей заявки строго по массиву позиций.
 */
export function calculateOrderMetrics(items: OrderItem[]): OrderMetrics {
  const totalCount = items.length;
  let matchedCount = 0;
  let pendingCount = 0;
  let matchedTotalKopecks = 0;
  const etaMap = new Map<string, number>();

  for (const item of items) {
    const isMatched =
      item.status === 'matched' &&
      item.unitPriceKopecks !== null &&
      item.lineTotalKopecks !== null;

    if (isMatched) {
      matchedCount += 1;
      matchedTotalKopecks += item.lineTotalKopecks!;
      if (item.shippingEta) {
        etaMap.set(item.shippingEta, (etaMap.get(item.shippingEta) ?? 0) + 1);
      }
    } else {
      pendingCount += 1;
    }
  }

  const progressPercent = totalCount > 0 ? Math.round((matchedCount / totalCount) * 100) : 0;
  const shippingGroups = Array.from(etaMap.entries()).map(([eta, count]) => ({
    eta,
    count,
  }));

  return {
    totalCount,
    matchedCount,
    pendingCount,
    matchedTotalKopecks,
    hasPendingItems: pendingCount > 0,
    progressPercent,
    shippingGroups,
  };
}

/**
 * Сопоставляет технические параметры между наименованием клиента и номенклатурой поставщика,
 * объясняя покупателю, почему при разной записи позиции эквивалентны (Ду110 <-> DN110, 3 м <-> 3000 мм, SN4, углы).
 */
export function extractTechMatchTags(
  clientName: string,
  supplierName: string | null
): string[] {
  if (!supplierName) return [];
  const tags: string[] = [];

  // 1. Сверка диаметра: Ду110 <-> DN110 или DN110 <-> DN110 / DN160 <-> DN160
  const clientDu = clientName.match(/Ду\s*(\d+)/i);
  const supplierDn = supplierName.match(/DN\s*(\d+(?:\/\d+)?)/i);
  const clientDn = clientName.match(/DN\s*(\d+(?:\/\d+)?)/i);

  if (clientDu && supplierDn && clientDu[1] === supplierDn[1]) {
    tags.push(`Ду${clientDu[1]} = DN${supplierDn[1]}`);
  } else if (clientDn && supplierDn && clientDn[1] === supplierDn[1]) {
    tags.push(`DN${supplierDn[1]}`);
  }

  // 2. Сверка материала: НПВХ <-> ПВХ (для наружной канализации это один стандарт PVC-U)
  if (/НПВХ/i.test(clientName) && /ПВХ/i.test(supplierName) && !/НПВХ/i.test(supplierName)) {
    tags.push('НПВХ = ПВХ (PVC-U)');
  }

  // 3. Сверка длины: 3 м <-> 3000 мм, 2 м <-> 2000 мм
  const clientMeters = clientName.match(/(\d+)\s*м(?:\b|$)/i);
  const supplierMm = supplierName.match(/(\d{3,4})\s*мм/i);
  if (clientMeters && supplierMm && Number(clientMeters[1]) * 1000 === Number(supplierMm[1])) {
    tags.push(`${clientMeters[1]} м = ${supplierMm[1]} мм`);
  }

  // 4. Класс кольцевой жёсткости SN4 / SN8
  const clientSn = clientName.match(/SN\s*(\d+)/i);
  const supplierSn = supplierName.match(/SN\s*(\d+)/i);
  if (supplierSn && (!clientSn || clientSn[1] === supplierSn[1])) {
    tags.push(`SN${supplierSn[1]}`);
  }

  // 5. Угол отвода / тройника (45°, 87°)
  const clientAngle = clientName.match(/(\d+)\s*°/);
  const supplierAngle = supplierName.match(/(\d+)\s*°/);
  if (clientAngle && supplierAngle && clientAngle[1] === supplierAngle[1]) {
    tags.push(`Угол ${supplierAngle[1]}°`);
  }

  return tags;
}

/**
 * Форматирует сумму в копейках в читаемый вид в рублях.
 */
export function formatRubles(kopecks: number, showZeroKopecks = false): string {
  const rubles = kopecks / 100;
  const hasKopecks = kopecks % 100 !== 0;
  const fractionDigits = showZeroKopecks || hasKopecks ? 2 : 0;

  return (
    new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(rubles) + ' ₽'
  );
}

/**
 * Резолвит корректный URL к статическому файлу с учётом Vite BASE_URL.
 */
export function resolvePublicAssetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${clean}`;
}

/**
 * Принудительно скачивает PDF-счёт через Blob (с безопасным fallback на прямую ссылку).
 */
export async function downloadFileByUrl(url: string, filename: string): Promise<void> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
  } catch {
    const fallbackLink = document.createElement('a');
    fallbackLink.href = url;
    fallbackLink.download = filename;
    fallbackLink.target = '_blank';
    fallbackLink.rel = 'noopener noreferrer';
    document.body.appendChild(fallbackLink);
    fallbackLink.click();
    fallbackLink.remove();
  }
}

/**
 * Экспортирует текущую спецификацию заявки в CSV (с UTF-8 BOM для Excel).
 */
export function exportItemsToCsv(orderNumber: string, items: OrderItem[]): void {
  const headers = [
    '№',
    'Позиция в заявке покупателя',
    'Предложение поставщика',
    'Артикул поставщика',
    'Кол-во',
    'Ед. изм.',
    'Цена за ед. (руб.)',
    'Сумма (руб.)',
    'Срок отгрузки',
    'Статус позиции',
  ];

  const escapeCsv = (val: string | number | null | undefined) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (/[;"\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = items.map((item) => [
    item.id,
    item.clientName,
    item.supplierName ?? 'Ожидает подбора',
    item.supplierSku ?? '—',
    item.quantity,
    item.unit,
    item.unitPriceKopecks !== null
      ? (item.unitPriceKopecks / 100).toFixed(2).replace('.', ',')
      : 'Уточняется',
    item.lineTotalKopecks !== null
      ? (item.lineTotalKopecks / 100).toFixed(2).replace('.', ',')
      : 'Уточняется',
    item.shippingEta ?? 'Уточняется',
    item.status === 'matched' ? 'Подобрано' : 'В подборе',
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsv(cell)).join(';'))
      .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `spec-order-${orderNumber}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
