import type { BuyerMessage, PaymentReport } from '../types';

export interface RuntimeSyncPayload {
  apiAvailable: boolean;
  messages?: BuyerMessage[];
  paymentReport?: PaymentReport | null;
}

/**
 * Гибридный адаптер данных:
 * - При запуске в fullstack/Docker окружении синхронизирует действия покупателя с REST API (/api/orders/:number).
 * - На статическом хостинге (GitHub Pages / Cloudflare Pages) работает полностью автономно без ошибок в консоли.
 */
export async function tryFetchOrderRuntimeState(
  orderNumber: string
): Promise<RuntimeSyncPayload> {
  // На статическом домене github.io не делаем лишних сетевых запросов к /api, чтобы не засорять DevTools 404-ответами
  if (
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('github.io')
  ) {
    return { apiAvailable: false };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`/api/orders/${orderNumber}/runtime`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeout);

    if (!res.ok) return { apiAvailable: false };
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { apiAvailable: false };
    }

    const data = (await res.json()) as {
      messages?: BuyerMessage[];
      paymentReport?: PaymentReport | null;
    };
    return {
      apiAvailable: true,
      messages: data.messages,
      paymentReport: data.paymentReport,
    };
  } catch {
    return { apiAvailable: false };
  }
}

export async function syncPaymentReportToApi(
  orderNumber: string,
  report: PaymentReport | null
): Promise<void> {
  if (
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('github.io')
  ) {
    return;
  }
  try {
    await fetch(`/api/orders/${orderNumber}/payment-report`, {
      method: report ? 'POST' : 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: report ? JSON.stringify(report) : undefined,
    });
  } catch {
    // fallback handled by localStorage
  }
}

export async function syncMessageToApi(
  orderNumber: string,
  messages: BuyerMessage[]
): Promise<void> {
  if (
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('github.io')
  ) {
    return;
  }
  try {
    await fetch(`/api/orders/${orderNumber}/messages`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });
  } catch {
    // fallback handled by localStorage
  }
}
