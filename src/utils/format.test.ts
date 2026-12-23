import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../data/scenarios';
import { calculateOrderMetrics, formatRubles } from './format';

describe('Расчёт показателей учебной заявки №853933', () => {
  it('базовый сценарий matching точно соответствует учебным данным order.json (9 из 10, 131 786 ₽)', () => {
    const scenario = SCENARIOS.matching;
    const metrics = calculateOrderMetrics(scenario.items);

    expect(scenario.number).toBe('853933');
    expect(metrics.totalCount).toBe(10);
    expect(metrics.matchedCount).toBe(9);
    expect(metrics.pendingCount).toBe(1);
    expect(metrics.hasPendingItems).toBe(true);
    expect(metrics.matchedTotalKopecks).toBe(13178600);
    expect(formatRubles(metrics.matchedTotalKopecks)).toMatch(/131\s786\s₽/);
  });

  it('необработанная позиция №10 не имеет нулевой цены и не искажает сумму', () => {
    const pendingItem = SCENARIOS.matching.items.find((i) => i.id === 10);
    expect(pendingItem).toBeDefined();
    expect(pendingItem?.status).toBe('pending');
    expect(pendingItem?.unitPriceKopecks).toBeNull();
    expect(pendingItem?.lineTotalKopecks).toBeNull();
  });

  it('сценарий received показывает 0 подобранных из 10 и недоступный счёт', () => {
    const scenario = SCENARIOS.received;
    const metrics = calculateOrderMetrics(scenario.items);

    expect(metrics.matchedCount).toBe(0);
    expect(metrics.pendingCount).toBe(10);
    expect(scenario.invoice.available).toBe(false);
    expect(scenario.paymentStatus).toBe('not_billed');
  });

  it('сценарий offer_ready показывает полный подбор 10 из 10 и пересчитанный итог', () => {
    const scenario = SCENARIOS.offer_ready;
    const metrics = calculateOrderMetrics(scenario.items);

    expect(metrics.matchedCount).toBe(10);
    expect(metrics.pendingCount).toBe(0);
    expect(metrics.hasPendingItems).toBe(false);
    expect(metrics.matchedTotalKopecks).toBeGreaterThan(13178600);
  });
});
