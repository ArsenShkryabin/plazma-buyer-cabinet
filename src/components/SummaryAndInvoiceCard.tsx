import {
  FileDown,
  ExternalLink,
  Eye,
  Share2,
  FileSpreadsheet,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import type { OrderScenario, PaymentReport, PaymentStatusId } from '../types';
import type { OrderMetrics } from '../utils/format';
import {
  exportItemsToCsv,
  formatRubles,
  resolvePublicAssetUrl,
} from '../utils/format';

interface SummaryAndInvoiceCardProps {
  scenario: OrderScenario;
  metrics: OrderMetrics;
  effectivePaymentStatus: PaymentStatusId;
  paymentReport: PaymentReport | null;
  onDownloadInvoice: () => void;
  onOpenPdfPreview: () => void;
  onShareWithAccounting: () => void;
  onOpenReportPayment: () => void;
  onNotify: (msg: string) => void;
}

export function SummaryAndInvoiceCard({
  scenario,
  metrics,
  effectivePaymentStatus,
  paymentReport,
  onDownloadInvoice,
  onOpenPdfPreview,
  onShareWithAccounting,
  onOpenReportPayment,
  onNotify,
}: SummaryAndInvoiceCardProps) {
  const pendingItems = scenario.items.filter((i) => i.status === 'pending');
  const pdfHref = resolvePublicAssetUrl(scenario.invoice.url);

  const updStatusText =
    scenario.stage === 'shipped'
      ? 'Отправлен в ЭДО и передан с водителем'
      : scenario.stage === 'in_fulfillment'
      ? 'Черновик УПД сформирован на складе'
      : 'Формируется при отгрузке';

  const certStatusText =
    scenario.stage === 'shipped' || scenario.stage === 'in_fulfillment'
      ? 'Паспорта ГОСТ (Sinikon SN4) приложены'
      : 'Доступны после комплектации партии';

  return (
    <aside aria-label="Финансовая сводка и счёт" className="space-y-4">
      {/* Финансовая сводка */}
      <div className="bg-white rounded-lg border border-zinc-200 print-flat overflow-hidden">
        <div className="px-4 py-3 bg-[#FAFAFA] border-b border-zinc-200 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Финансовая сводка
          </span>
          <span className="font-mono text-[11px] text-zinc-500">
            {metrics.matchedCount} / {metrics.totalCount} поз.
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div>
            <div className="text-xs text-zinc-500">
              {metrics.hasPendingItems
                ? 'Предварительный итог по оценённым позициям'
                : 'Итоговая стоимость спецификации'}
            </div>
            {metrics.matchedCount > 0 ? (
              <>
                <div className="mt-1 text-3xl font-bold font-mono tracking-tight text-zinc-950 tabular-nums">
                  {formatRubles(metrics.matchedTotalKopecks)}
                </div>
                <div className="text-[11px] text-zinc-500 mt-1">
                  Точная сумма:{' '}
                  <span className="font-mono">
                    {formatRubles(metrics.matchedTotalKopecks, true)}
                  </span>{' '}
                  · Без НДС
                </div>
              </>
            ) : (
              <div className="mt-1 text-xl font-bold text-zinc-500">
                Ожидается расчёт
              </div>
            )}
          </div>

          {/* Строгая детализация строк расчёта */}
          <dl className="border-t border-b border-zinc-200 py-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600">Подобрано и оценено:</dt>
              <dd className="font-mono font-medium text-zinc-900">
                {metrics.matchedCount} поз. ({formatRubles(metrics.matchedTotalKopecks)})
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600">Ожидают подбора:</dt>
              <dd
                className={`font-mono font-medium ${
                  metrics.pendingCount > 0 ? 'text-amber-800' : 'text-zinc-500'
                }`}
              >
                {metrics.pendingCount > 0
                  ? `${metrics.pendingCount} поз. (на расчёте)`
                  : '0 поз.'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600">Налог (НДС):</dt>
              <dd className="text-zinc-700">Не предусмотрено</dd>
            </div>
          </dl>

          {/* Объяснение, почему сумма изменится (ключевое требование ТЗ) */}
          {metrics.hasPendingItems && metrics.matchedCount > 0 && (
            <div className="border-l-3 border-l-amber-500 bg-amber-50/50 border border-amber-200/80 rounded-r p-3 space-y-1 text-xs">
              <div className="font-semibold text-amber-950">
                Сумма не окончательная и увеличится
              </div>
              <p className="text-zinc-700 leading-relaxed text-[11px]">
                В текущий итог <strong>{formatRubles(metrics.matchedTotalKopecks)}</strong> не входит{' '}
                {pendingItems.length === 1
                  ? `позиция №${pendingItems[0].id} («${pendingItems[0].clientName}», ${pendingItems[0].quantity} ${pendingItems[0].unit})`
                  : `${pendingItems.length} поз. в подборе`}
                . После подтверждения цены поставщиком итоговая стоимость заявки будет пересчитана.
              </p>
            </div>
          )}

          {/* Сводка по волнам отгрузки */}
          {metrics.shippingGroups.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Сроки комплектации партий
              </div>
              <ul className="divide-y divide-zinc-200 border border-zinc-200 rounded-md bg-[#FAFAFA] text-xs">
                {metrics.shippingGroups.map((group) => (
                  <li
                    key={group.eta}
                    className="px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-zinc-700">{group.eta}</span>
                    <span className="font-mono font-semibold text-zinc-900 shrink-0">
                      {group.count} поз.
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Документ счёта DEMO-853933 */}
      <div className="bg-white rounded-lg border border-zinc-200 print-flat overflow-hidden">
        <div className="px-4 py-3 bg-[#FAFAFA] border-b border-zinc-200 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Счёт и документооборот (ЭДО)
          </span>
          {scenario.invoice.available && (
            <span className="font-mono text-[11px] font-semibold text-zinc-900">
              {scenario.invoice.number}
            </span>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          {scenario.invoice.available ? (
            <>
              <dl className="text-xs space-y-1.5">
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-500">Документ:</dt>
                  <dd className="font-mono font-semibold text-zinc-900">
                    Счёт № {scenario.invoice.number}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-500">Дата выпуска:</dt>
                  <dd className="text-zinc-800">{scenario.invoice.date}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-500">Резерв цен / статус:</dt>
                  <dd className="text-zinc-800 font-medium">{scenario.invoice.validUntil}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-500">Состав счёта:</dt>
                  <dd className="text-zinc-800">
                    {scenario.invoice.isPreliminary
                      ? '9 готовых позиций из 10'
                      : `${metrics.matchedCount} из ${metrics.totalCount} позиций`}
                  </dd>
                </div>
              </dl>

              <div className="no-print space-y-2 pt-1">
                <button
                  type="button"
                  onClick={onDownloadInvoice}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 transition cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Скачать счёт PDF ({scenario.invoice.filename})</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onOpenPdfPreview}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-zinc-800 bg-[#FAFAFA] hover:bg-zinc-100 border border-zinc-300 transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-zinc-600" />
                    <span>Предпросмотр</span>
                  </button>

                  <a
                    href={pdfHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-zinc-800 bg-[#FAFAFA] hover:bg-zinc-100 border border-zinc-300 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-600" />
                    <span>Открыть PDF</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={onShareWithAccounting}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-200 transition cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Скопировать данные счёта для бухгалтерии</span>
                </button>

                {effectivePaymentStatus === 'unpaid' && (
                  <button
                    type="button"
                    onClick={onOpenReportPayment}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold text-zinc-900 bg-amber-100/80 hover:bg-amber-200/70 border border-amber-300 transition cursor-pointer"
                  >
                    <span>Сообщить об оплате (указать № п/п)</span>
                  </button>
                )}

                {effectivePaymentStatus === 'checking' && paymentReport && (
                  <div className="border border-sky-300 bg-sky-50/60 rounded-md p-2.5 text-xs text-sky-950">
                    <div className="font-semibold">
                      Платёжное поручение №{paymentReport.paymentOrderNumber} на проверке
                    </div>
                    <div className="text-[11px] text-sky-800 mt-0.5">
                      Передано: {paymentReport.reportedAt}
                    </div>
                  </div>
                )}

                {effectivePaymentStatus === 'paid' && (
                  <div className="border border-emerald-300 bg-emerald-50/60 rounded-md p-2.5 text-xs font-medium text-emerald-950">
                    Оплата по счёту зачислена полностью
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-xs text-zinc-600 space-y-1">
              <p className="font-semibold text-zinc-900">Счёт ещё не выпущен</p>
              <p className="leading-relaxed">{scenario.invoice.note}</p>
            </div>
          )}

          {/* Реестр сопутствующих B2B-документов по заказу */}
          <div className="no-print pt-3 border-t border-zinc-200 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Комплект документов по сделке
            </div>
            <ul className="divide-y divide-zinc-200 border border-zinc-200 rounded-md bg-[#FAFAFA] text-xs">
              <li className="px-3 py-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-zinc-700">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span>Ведомость КП (CSV)</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    exportItemsToCsv(scenario.number, scenario.items);
                    onNotify(`Ведомость заявки №${scenario.number} выгружена в CSV`);
                  }}
                  className="font-mono text-[11px] font-semibold text-zinc-900 underline underline-offset-2 hover:text-zinc-600 cursor-pointer"
                >
                  Скачать
                </button>
              </li>

              <li className="px-3 py-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-zinc-700">
                  <FileCheck2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span>УПД (ЭДО / оригинал)</span>
                </span>
                <span
                  className={`text-[11px] text-right ${
                    scenario.stage === 'shipped'
                      ? 'text-emerald-800 font-medium'
                      : 'text-zinc-500'
                  }`}
                >
                  {updStatusText}
                </span>
              </li>

              <li className="px-3 py-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-zinc-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span>Паспорта качества</span>
                </span>
                <span
                  className={`text-[11px] text-right ${
                    scenario.stage === 'shipped' || scenario.stage === 'in_fulfillment'
                      ? 'text-emerald-800 font-medium'
                      : 'text-zinc-500'
                  }`}
                >
                  {certStatusText}
                </span>
              </li>
            </ul>
          </div>

          {scenario.invoice.available && (
            <p className="text-[11px] text-zinc-400 leading-relaxed pt-1">
              {scenario.invoice.note}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
