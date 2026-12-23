import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, History, Truck } from 'lucide-react';
import { ORDER_STAGES } from '../data/scenarios';
import type { OrderScenario, PaymentReport } from '../types';

interface StatusTimelineProps {
  scenario: OrderScenario;
  paymentReport: PaymentReport | null;
}

export function StatusTimeline({
  scenario,
  paymentReport,
}: StatusTimelineProps) {
  const [showAuditLog, setShowAuditLog] = useState(false);

  const currentIndex = ORDER_STAGES.findIndex((s) => s.id === scenario.stage);

  const isPaymentReportedByBuyer =
    paymentReport !== null &&
    (scenario.stage === 'matching' || scenario.stage === 'offer_ready');

  return (
    <section
      aria-label="Маршрут обработки заявки"
      className="bg-white rounded-lg border border-zinc-200 print-flat overflow-hidden"
    >
      {/* Горизонтальный инженерный конвейер этапов */}
      <div className="border-b border-zinc-200">
        <ol className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-zinc-200">
          {ORDER_STAGES.map((step, idx) => {
            const isCompleted = idx < currentIndex;
            const isCurrent = idx === currentIndex;
            const timestamp = scenario.stageTimestamps[step.id];

            return (
              <li
                key={step.id}
                className={`relative p-3.5 transition ${
                  isCurrent
                    ? 'bg-zinc-900 text-white'
                    : isCompleted
                    ? 'bg-white text-zinc-900'
                    : 'bg-[#FAFAFA] text-zinc-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`font-mono text-[11px] font-semibold tracking-wider ${
                      isCurrent
                        ? 'text-amber-300'
                        : isCompleted
                        ? 'text-emerald-700'
                        : 'text-zinc-400'
                    }`}
                  >
                    {isCompleted ? '✓ ПРОЙДЕН' : isCurrent ? `● ЭТАП ${step.code}` : `ЭТАП ${step.code}`}
                  </span>

                  {isCompleted && (
                    <span className="w-4 h-4 rounded-full bg-emerald-600/10 text-emerald-700 flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div
                  className={`text-sm font-semibold leading-tight ${
                    isCurrent
                      ? 'text-white'
                      : isCompleted
                      ? 'text-zinc-900'
                      : 'text-zinc-500'
                  }`}
                >
                  {step.shortTitle}
                </div>

                <div
                  className={`text-[11px] mt-1 leading-snug ${
                    isCurrent ? 'text-zinc-300' : 'text-zinc-500'
                  }`}
                >
                  {timestamp ? (
                    <span className="font-mono">{timestamp}</span>
                  ) : (
                    step.subtitle
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Операционная сводка: что сейчас происходит, нужно ли действие покупателя и что дальше */}
      <div className="p-4 sm:p-5 space-y-4">
        {isPaymentReportedByBuyer ? (
          <div className="border-l-4 border-l-sky-600 border border-zinc-200 rounded-r-md bg-sky-50/40 p-4 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-800">
                Платёж зарегистрирован клиентом · Сверка с банком
              </span>
              <span className="font-mono text-xs text-zinc-500">
                {paymentReport.reportedAt}
              </span>
            </div>
            <h2 className="text-base font-bold text-zinc-950">
              Платёжное поручение № {paymentReport.paymentOrderNumber} передано в финансовый отдел
            </h2>
            <p className="text-sm text-zinc-700 leading-relaxed">
              Подобранные позиции поставлены во временный складской резерв. После поступления банковской выписки статус оплаты сменится на «Оплачено», а заказ автоматически перейдёт на этап складской комплектации.
            </p>
          </div>
        ) : (
          <div
            className={`border-l-4 border border-zinc-200 rounded-r-md p-4 space-y-2 ${
              scenario.actionBanner.requiresBuyerAction
                ? 'border-l-amber-500 bg-amber-50/25'
                : 'border-l-zinc-800 bg-[#FAFAFA]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider ${
                  scenario.actionBanner.requiresBuyerAction
                    ? 'text-amber-900'
                    : 'text-zinc-600'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    scenario.actionBanner.requiresBuyerAction
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                  }`}
                />
                {scenario.actionBanner.badgeText}
              </span>

              <button
                type="button"
                onClick={() => setShowAuditLog((v) => !v)}
                className="no-print inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>Журнал учётной системы ({scenario.auditLog.length})</span>
                {showAuditLog ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-zinc-950 leading-snug">
              {scenario.actionBanner.title}
            </h2>

            <p className="text-sm text-zinc-700 leading-relaxed">
              {scenario.actionBanner.description}
            </p>

            <div className="pt-2 border-t border-zinc-200/70 text-xs text-zinc-600">
              <span className="font-semibold text-zinc-900">Следующий шаг: </span>
              {scenario.actionBanner.nextStepText}
            </div>
          </div>
        )}

        {/* Данные транспортной накладной (если заказ уже отгружен) */}
        {scenario.shipmentTracking && (
          <div className="border border-zinc-200 rounded-md bg-[#FAFAFA] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-zinc-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-zinc-900">
                  Транспортная накладная:{' '}
                  <span className="font-mono">{scenario.shipmentTracking.waybillNumber}</span>
                </div>
                <div className="text-zinc-600 mt-0.5">
                  {scenario.shipmentTracking.carrier} · Терминал: {scenario.shipmentTracking.warehouse}
                </div>
              </div>
            </div>
            <span className="font-mono text-zinc-600 shrink-0">
              Отгрузка: {scenario.shipmentTracking.shippedAt}
            </span>
          </div>
        )}

        {/* Раскрываемый лог событий из ERP / 1С */}
        {showAuditLog && (
          <div className="no-print border border-zinc-200 rounded-md bg-[#FAFAFA] p-3.5 space-y-2">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500">
              История обработки заявки в учётной системе
            </div>
            <ul className="divide-y divide-zinc-200/80 text-xs">
              {scenario.auditLog.map((entry) => (
                <li
                  key={entry.id}
                  className="py-2 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                >
                  <span className="font-mono text-[11px] text-zinc-500 shrink-0 w-32">
                    {entry.time}
                  </span>
                  <span className="font-mono text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-zinc-200/70 text-zinc-700 shrink-0 w-fit">
                    {entry.source}
                  </span>
                  <span className="text-zinc-800">{entry.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
