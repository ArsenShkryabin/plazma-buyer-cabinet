import { describe, expect, it } from 'vitest';
import { ORDER_STAGES, SCENARIOS } from '../data/scenarios';
import { calculateOrderMetrics, formatRubles } from './format';

describe('Инварианты заявки №853933 и бизнес-логика B2B-кабинета', () => {
  it('базовый сценарий matching строго соответствует order.json (9 из 10, 131 786 ₽)', () => {
    const scenario = SCENARIOS.matching;
    const metrics = calculateOrderMetrics(scenario.items);

    expect(scenario.number).toBe('853933');
    expect(metrics.totalCount).toBe(10);
    expect(metrics.matchedCount).toBe(9);
    expect(metrics.pendingCount).toBe(1);
    expect(metrics.hasPendingItems).toBe(true);
    expect(metrics.matchedTotalKopecks).toBe(13178600);
    expect(formatRubles(metrics.matchedTotalKopecks)).toMatch(/131\s786\s₽/);
    expect(formatRubles(metrics.matchedTotalKopecks, true)).toMatch(/131\s786,00\s₽/);
  });

  it('каждая оцененная строка имеет математически верную сумму lineTotal = unitPrice * quantity', () => {
    for (const stage of ORDER_STAGES) {
      const items = SCENARIOS[stage.id].items;
      for (const item of items) {
        if (item.status === 'matched') {
          expect(item.unitPriceKopecks).not.toBeNull();
          expect(item.lineTotalKopecks).toBe(item.unitPriceKopecks! * item.quantity);
        } else {
          expect(item.unitPriceKopecks).toBeNull();
          expect(item.lineTotalKopecks).toBeNull();
        }
      }
    }
  });

  it('сценарий received не выставляет счёт и показывает 0 оценённых из 10', () => {
    const scenario = SCENARIOS.received;
    const metrics = calculateOrderMetrics(scenario.items);

    expect(metrics.matchedCount).toBe(0);
    expect(metrics.pendingCount).toBe(10);
    expect(scenario.invoice.available).toBe(false);
    expect(scenario.paymentStatus).toBe('not_billed');
  });

  it('сценарии offer_ready, in_fulfillment и shipped содержат полный расчёт 10/10 и журнал ERP', () => {
    for (const id of ['offer_ready', 'in_fulfillment', 'shipped'] as const) {
      const sc = SCENARIOS[id];
      const metrics = calculateOrderMetrics(sc.items);
      expect(metrics.matchedCount).toBe(10);
      expect(metrics.pendingCount).toBe(0);
      expect(sc.auditLog.length).toBeGreaterThan(0);
    }
  });
});
