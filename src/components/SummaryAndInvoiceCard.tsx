import {
  FileDown,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Receipt,
  CreditCard,
  Clock,
  Truck,
} from 'lucide-react';
import type { OrderScenario, PaymentReport, PaymentStatusId } from '../types';
import type { OrderMetrics } from '../utils/format';
import { formatRubles, resolvePublicAssetUrl } from '../utils/format';

interface SummaryAndInvoiceCardProps {
  scenario: OrderScenario;
  metrics: OrderMetrics;
  effectivePaymentStatus: PaymentStatusId;
  paymentReport: PaymentReport | null;
  onDownloadInvoice: () => void;
  onOpenReportPayment: () => void;
}

export function SummaryAndInvoiceCard({
  scenario,
  metrics,
  effectivePaymentStatus,
  paymentReport,
  onDownloadInvoice,
  onOpenReportPayment,
}: SummaryAndInvoiceCardProps) {
  const pendingItems = scenario.items.filter((i) => i.status === 'pending');
  const pdfHref = resolvePublicAssetUrl(scenario.invoice.url);

  return (
    <aside aria-label="Итоговая стоимость и счёт" className="space-y-5">
      {/* Карточка ИТОГА */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {metrics.hasPendingItems ? 'Предварительный итог' : 'Итого по заявке'}
          </span>
          <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
            Оценено {metrics.matchedCount} из {metrics.totalCount} поз.
          </span>
        </div>

        <div>
          {metrics.matchedCount > 0 ? (
            <>
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
                {formatRubles(metrics.matchedTotalKopecks)}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Сумма по {metrics.matchedCount} подобранным позициям • Отдельное начисление НДС не предусмотрено
              </p>
            </>
          ) : (
            <>
              <div className="text-2xl font-bold text-slate-500">Расчёт стоимости…</div>
              <p className="text-xs text-slate-500 mt-1">
                Сумма появится после подбора товаров специалистом отдела снабжения
              </p>
            </>
          )}
        </div>

        {/* Явное объяснение, почему итог может измениться (требование ТЗ) */}
        {metrics.hasPendingItems && metrics.matchedCount > 0 && (
          <div className="rounded-xl border border-amber-300/90 bg-amber-50/80 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Итоговая сумма ещё может увеличиться</span>
            </div>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              В расчёт пока не включена{' '}
              {pendingItems.length === 1
                ? `позиция №${pendingItems[0].id} («${pendingItems[0].clientName}», ${pendingItems[0].quantity} ${pendingItems[0].unit})`
                : `ещё ${pendingItems.length} поз.`}
              . Как только поставщик подтвердит наличие и цену, мы обновим итоговую сумму.
            </p>
          </div>
        )}

        {/* Сводка по партиям отгрузки */}
        {metrics.shippingGroups.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-slate-400" />
              <span>Ориентировочные сроки отгрузки:</span>
            </div>
            <ul className="space-y-1.5">
              {metrics.shippingGroups.map((group) => (
                <li
                  key={group.eta}
                  className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg"
                >
                  <span>{group.eta}</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {group.count} поз.
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Карточка СЧЁТА НА ОПЛАТУ */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Счёт на оплату</h3>
              <p className="text-xs text-slate-500">
                {scenario.invoice.available
                  ? `№ ${scenario.invoice.number} от ${scenario.invoice.date}`
                  : 'Будет сформирован после оценки'}
              </p>
            </div>
          </div>
        </div>

        {scenario.invoice.available ? (
          <>
            <dl className="text-xs space-y-2 bg-slate-50 rounded-xl p-3.5 border border-slate-200/70">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Номер документа:</dt>
                <dd className="font-mono font-semibold text-slate-900">
                  {scenario.invoice.number}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Включено позиций:</dt>
                <dd className="font-medium text-slate-800">
                  {scenario.invoice.isPreliminary
                    ? `9 из 10 (предварительный)`
                    : `${metrics.matchedCount} из ${metrics.totalCount}`}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Срок действия / статус:</dt>
                <dd className="font-medium text-slate-800">{scenario.invoice.validUntil}</dd>
              </div>
            </dl>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onDownloadInvoice}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-xs transition cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Скачать счёт PDF ({scenario.invoice.filename})</span>
              </button>

              <a
                href={pdfHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Открыть PDF в новой вкладке</span>
              </a>

              {effectivePaymentStatus === 'unpaid' && (
                <button
                  type="button"
                  onClick={onOpenReportPayment}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Я оплатил счёт — сообщить номер п/п</span>
                </button>
              )}

              {effectivePaymentStatus === 'checking' && paymentReport && (
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-900 flex items-start gap-2">
                  <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Платёж №{paymentReport.paymentOrderNumber} на проверке</div>
                    <div className="text-blue-700 mt-0.5">Отправлено: {paymentReport.reportedAt}</div>
                  </div>
                </div>
              )}

              {effectivePaymentStatus === 'paid' && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">Оплата по счёту получена в полном объёме</span>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              {scenario.invoice.note}
            </p>
          </>
        ) : (
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs text-slate-600 space-y-1.5">
            <p className="font-medium text-slate-800">PDF-счёт пока не сформирован</p>
            <p className="leading-relaxed">{scenario.invoice.note}</p>
          </div>
        )}
      </div>
    </aside>
  );
}
