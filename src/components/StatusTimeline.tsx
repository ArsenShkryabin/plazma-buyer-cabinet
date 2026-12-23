import {
  Check,
  AlertCircle,
  Info,
  ArrowRight,
  Truck,
  PackageCheck,
} from 'lucide-react';
import { ORDER_STAGES } from '../data/scenarios';
import type { OrderScenario, PaymentReport } from '../types';
import type { OrderMetrics } from '../utils/format';

interface StatusTimelineProps {
  scenario: OrderScenario;
  metrics: OrderMetrics;
  paymentReport: PaymentReport | null;
}

export function StatusTimeline({ scenario, metrics, paymentReport }: StatusTimelineProps) {
  const currentIndex = ORDER_STAGES.findIndex((s) => s.id === scenario.stage);
  const currentStageDef = ORDER_STAGES[currentIndex];
  const nextStageDef = ORDER_STAGES[currentIndex + 1] ?? null;

  // Если покупатель уже сообщил об оплате на этапе matching / offer_ready, адаптируем подсказку действия
  const isPaymentReportedByBuyer =
    paymentReport !== null &&
    (scenario.stage === 'matching' || scenario.stage === 'offer_ready');

  return (
    <section
      aria-label="Статус обработки заявки"
      className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6"
    >
      {/* Верхняя строка: текущий этап обработки + прогресс подбора */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <span>Этап обработки заявки ({currentIndex + 1} из {ORDER_STAGES.length})</span>
          </div>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
            {currentStageDef.title}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">{currentStageDef.subtitle}</p>
        </div>

        {/* Прогресс подбора позиций */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 min-w-[240px] sm:min-w-[280px]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
            <span>Подобрано товарных позиций</span>
            <span className="font-mono font-semibold text-slate-900">
              {metrics.matchedCount} из {metrics.totalCount} ({metrics.progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                metrics.pendingCount === 0 ? 'bg-emerald-500' : 'bg-blue-600'
              }`}
              style={{ width: `${metrics.progressPercent}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] text-slate-500">
            <span>
              {metrics.pendingCount > 0
                ? `Ожидает подбора: ${metrics.pendingCount} поз.`
                : 'Все позиции оценены'}
            </span>
            {nextStageDef && <span className="shrink-0">Далее: {nextStageDef.shortTitle}</span>}
          </div>
        </div>
      </div>

      {/* Визуальная лента этапов (Stepper) */}
      <div className="pt-1">
        <ol className="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:gap-2">
          {ORDER_STAGES.map((step, idx) => {
            const isCompleted = idx < currentIndex;
            const isCurrent = idx === currentIndex;

            return (
              <li
                key={step.id}
                className={`relative flex sm:flex-col items-start sm:items-start gap-3 sm:gap-2 p-3 rounded-xl border transition ${
                  isCurrent
                    ? 'bg-blue-50/70 border-blue-300 ring-1 ring-blue-200'
                    : isCompleted
                    ? 'bg-emerald-50/40 border-emerald-200/80'
                    : 'bg-slate-50/60 border-slate-200/70 opacity-75'
                }`}
              >
                <div className="flex items-center gap-2 w-full">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
                  </span>

                  <span
                    className={`text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                      isCompleted
                        ? 'text-emerald-700 bg-emerald-100/80'
                        : isCurrent
                        ? 'text-blue-700 bg-blue-100'
                        : 'text-slate-500 bg-slate-200/70'
                    }`}
                  >
                    {isCompleted ? 'Пройдено' : isCurrent ? 'Сейчас' : 'Далее'}
                  </span>
                </div>

                <div>
                  <div
                    className={`text-sm font-semibold leading-snug ${
                      isCurrent
                        ? 'text-blue-950'
                        : isCompleted
                        ? 'text-slate-900'
                        : 'text-slate-600'
                    }`}
                  >
                    {step.shortTitle}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {step.subtitle}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Баннер действия покупателя: что происходит + требуется ли действие + что дальше */}
      {isPaymentReportedByBuyer ? (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-col sm:flex-row gap-3.5">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              Вы сообщили об оплате · Проверяем поступление средств
            </div>
            <p className="font-semibold text-slate-900">
              Платёжное поручение № {paymentReport.paymentOrderNumber} передано в бухгалтерию
            </p>
            <p className="text-slate-700">
              Менеджер поставил подобранные товары в предварительный резерв. Как только банк подтвердит зачисление, заявка перейдёт на этап «Комплектация».
            </p>
          </div>
        </div>
      ) : (
        <div
          className={`rounded-xl border p-4 flex flex-col sm:flex-row gap-3.5 ${
            scenario.actionBanner.requiresBuyerAction
              ? 'border-amber-300/90 bg-amber-50/70'
              : 'border-slate-200 bg-slate-50/90'
          }`}
        >
          {scenario.actionBanner.requiresBuyerAction ? (
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <PackageCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          )}

          <div className="space-y-1.5 text-sm flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  scenario.actionBanner.requiresBuyerAction
                    ? 'bg-amber-200/70 text-amber-950'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {scenario.actionBanner.badgeText}
              </span>
            </div>

            <p className="font-semibold text-slate-900 text-base">
              {scenario.actionBanner.title}
            </p>
            <p className="text-slate-700 leading-relaxed">
              {scenario.actionBanner.description}
            </p>

            <div className="pt-1 flex items-start sm:items-center gap-1.5 text-xs font-medium text-slate-600">
              <ArrowRight className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong>Что дальше:</strong> {scenario.actionBanner.nextStepText}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Информация об отгрузке (для финального этапа shipped) */}
      {scenario.shipmentTracking && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold text-emerald-950">
                Накладная: <span className="font-mono">{scenario.shipmentTracking.waybillNumber}</span>
              </div>
              <div className="text-emerald-800 text-xs mt-0.5">
                {scenario.shipmentTracking.carrier} • Отправлено: {scenario.shipmentTracking.shippedAt}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
