import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, History, Truck } from 'lucide-react';
import { ORDER_STAGES } from '../data/scenarios';
import type {
  AuditLogEntry,
  OrderScenario,
  PartialStrategyId,
  PaymentReport,
} from '../types';

interface StatusTimelineProps {
  scenario: OrderScenario;
  paymentReport: PaymentReport | null;
  partialStrategy: PartialStrategyId | null;
  onSelectPartialStrategy: (strategy: PartialStrategyId) => void;
}

const STRATEGY_OPTIONS: Array<{
  id: PartialStrategyId;
  title: string;
  desc: string;
  logText: string;
}> = [
  {
    id: 'split_pay_9',
    title: 'Оплачу 9 готовых позиций сейчас (131 786 ₽)',
    desc: 'Зафиксировать резерв и отгрузить готовое первой волной; поз. №10 оформить отдельным досчётом.',
    logText:
      'Покупатель выбрал раздельную отгрузку: оплата текущего счёта DEMO-853933 на 9 позиций, строка №10 выделяется в допоставку.',
  },
  {
    id: 'wait_all_10',
    title: 'Жду расчёта поз. №10 и единый счёт на все 10 позиций',
    desc: 'Не дробить оплату: дождаться подтверждения цены тройника DN160/110 и получить общий счёт.',
    logText:
      'Покупатель запросил единый финальный счёт после завершения расчёта позиции №10 (без разделения партий).',
  },
  {
    id: 'allow_analog_10',
    title: 'Согласен на технический аналог / сборный узел по поз. №10',
    desc: 'Разрешить инженеру подобрать эквивалентный узел (тройник 160 + редукция 160/110 SN4) со склада.',
    logText:
      'Покупатель разрешил подбор складского технического аналога / переходного узла по позиции №10 для ускорения счёта.',
  },
];

export function StatusTimeline({
  scenario,
  paymentReport,
  partialStrategy,
  onSelectPartialStrategy,
}: StatusTimelineProps) {
  const [showAuditLog, setShowAuditLog] = useState(false);

  const currentIndex = ORDER_STAGES.findIndex((s) => s.id === scenario.stage);

  const isPaymentReportedByBuyer =
    paymentReport !== null &&
    (scenario.stage === 'matching' || scenario.stage === 'offer_ready');

  const selectedStrategyMeta = partialStrategy
    ? STRATEGY_OPTIONS.find((o) => o.id === partialStrategy) ?? null
    : null;

  // Объединяем системный лог ERP и зафиксированные действия покупателя
  const combinedAuditLog: AuditLogEntry[] = [
    ...(paymentReport
      ? [
          {
            id: 'client-payment-log',
            time: paymentReport.reportedAt,
            source: 'Клиент' as const,
            text: `Передано уведомление об оплате: п/п №${paymentReport.paymentOrderNumber}${
              paymentReport.comment ? ` (${paymentReport.comment})` : ''
            }.`,
          },
        ]
      : []),
    ...(selectedStrategyMeta && scenario.stage === 'matching'
      ? [
          {
            id: 'client-strategy-log',
            time: 'Зафиксировано в портале',
            source: 'Клиент' as const,
            text: selectedStrategyMeta.logText,
          },
        ]
      : []),
    ...scenario.auditLog,
  ];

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
            className={`border-l-4 border border-zinc-200 rounded-r-md p-4 space-y-3 ${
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
                <span>Журнал учётной системы ({combinedAuditLog.length})</span>
                {showAuditLog ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base sm:text-lg font-bold text-zinc-950 leading-snug">
                {scenario.actionBanner.title}
              </h2>
              <p className="text-sm text-zinc-700 leading-relaxed">
                {scenario.actionBanner.description}
              </p>
            </div>

            {/* Интерактивный выбор стратегии покупателя для сценария 9 из 10 (matching) */}
            {scenario.stage === 'matching' && (
              <div className="no-print pt-2 border-t border-zinc-200/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900">
                    Выберите предпочтительный порядок работы по заявке (передаётся инженеру):
                  </span>
                  {selectedStrategyMeta && (
                    <span className="font-mono text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      ✓ Решение передано в отдел снабжения
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                  {STRATEGY_OPTIONS.map((opt) => {
                    const isSelected = partialStrategy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectPartialStrategy(opt.id)}
                        aria-pressed={isSelected}
                        className={`text-left p-3 rounded-md border transition cursor-pointer flex flex-col justify-between gap-1 ${
                          isSelected
                            ? 'bg-zinc-900 text-white border-zinc-900 shadow-2xs'
                            : 'bg-white hover:bg-zinc-50 text-zinc-900 border-zinc-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold leading-snug">
                            {opt.title}
                          </span>
                          <span
                            className={`mt-0.5 w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-amber-400 bg-amber-400 text-zinc-950'
                                : 'border-zinc-300'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                        </div>
                        <span
                          className={`text-[11px] leading-relaxed ${
                            isSelected ? 'text-zinc-300' : 'text-zinc-500'
                          }`}
                        >
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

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
              {combinedAuditLog.map((entry) => (
                <li
                  key={entry.id}
                  className="py-2 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                >
                  <span className="font-mono text-[11px] text-zinc-500 shrink-0 w-40">
                    {entry.time}
                  </span>
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded shrink-0 w-fit ${
                      entry.source === 'Клиент'
                        ? 'bg-zinc-900 text-white'
                        : 'bg-zinc-200/70 text-zinc-700'
                    }`}
                  >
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
