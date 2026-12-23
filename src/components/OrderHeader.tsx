import {
  FileDown,
  Copy,
  Check,
  MessageSquare,
  Printer,
  Eye,
  Share2,
} from 'lucide-react';
import type { OrderScenario, PaymentStatusId } from '../types';
import type { OrderMetrics } from '../utils/format';
import { formatRubles } from '../utils/format';

interface OrderHeaderProps {
  scenario: OrderScenario;
  metrics: OrderMetrics;
  effectivePaymentStatus: PaymentStatusId;
  copiedField: string | null;
  onCopy: (text: string, label: string) => void;
  onDownloadInvoice: () => void;
  onOpenPdfPreview: () => void;
  onShareWithAccounting: () => void;
  onPrintSpec: () => void;
  onOpenChat: () => void;
  messagesCount: number;
}

const PAYMENT_STATUS_META: Record<
  PaymentStatusId,
  {
    label: string;
    subtext: string;
    dotClass: string;
    tagClass: string;
  }
> = {
  not_billed: {
    label: 'Счёт не выставлен',
    subtext: 'Ожидается оценка позиций',
    dotClass: 'bg-zinc-400',
    tagClass: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  },
  unpaid: {
    label: 'Ожидает оплаты',
    subtext: 'Безналичный расчёт по счёту',
    dotClass: 'bg-amber-500',
    tagClass: 'bg-amber-50 text-amber-900 border-amber-300/80',
  },
  checking: {
    label: 'Платёж на проверке',
    subtext: 'Сверка банковской выписки',
    dotClass: 'bg-sky-600',
    tagClass: 'bg-sky-50 text-sky-900 border-sky-300/80',
  },
  paid: {
    label: 'Оплачено полностью',
    subtext: 'Средства зачислены',
    dotClass: 'bg-emerald-600',
    tagClass: 'bg-emerald-50 text-emerald-900 border-emerald-300/80',
  },
};

export function OrderHeader({
  scenario,
  metrics,
  effectivePaymentStatus,
  copiedField,
  onCopy,
  onDownloadInvoice,
  onOpenPdfPreview,
  onShareWithAccounting,
  onPrintSpec,
  onOpenChat,
  messagesCount,
}: OrderHeaderProps) {
  const paymentMeta = PAYMENT_STATUS_META[effectivePaymentStatus];

  return (
    <header className="bg-white border-b border-zinc-200 print-flat">
      {/* Верхняя полоса корпоративного портала */}
      <div className="border-b border-zinc-200/80 bg-[#FAFAFA]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4 text-xs">
          {/* Бренд + хлебные крошки */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              {/* Строгий геометрический знак инженерных сетей (трубный узел) */}
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-zinc-900 shrink-0"
              >
                <rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor" />
                <path
                  d="M7 8h6a3 3 0 0 1 3 3v6M7 13h4"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="square"
                />
              </svg>
              <span className="font-bold tracking-tight text-zinc-900 text-sm">
                ИНЖСНАБ<span className="text-zinc-400 font-normal">.B2B</span>
              </span>
            </div>

            <span className="text-zinc-300 hidden sm:inline">/</span>
            <nav
              aria-label="Навигация"
              className="hidden sm:flex items-center gap-1.5 text-zinc-500 truncate"
            >
              <span>Заявки на комплектацию</span>
              <span className="text-zinc-300">/</span>
              <span className="text-zinc-900 font-medium font-mono">
                № {scenario.number}
              </span>
            </nav>
          </div>

          {/* Организация покупателя + учебная маркировка */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/90"
              title="Все реквизиты и документы учебные и не предназначены для оплаты"
            >
              Учебные реквизиты · Не для оплаты
            </span>
            <div className="flex items-center gap-2 pl-2.5 md:border-l border-zinc-200 text-zinc-700">
              <span className="font-medium truncate max-w-[180px] sm:max-w-none">
                {scenario.payer.name}
              </span>
              <span className="hidden sm:inline font-mono text-[11px] text-zinc-500">
                ИНН {scenario.payer.inn}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Титульный блок документа заявки */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          {/* Заголовок заявки и метаданные */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-zinc-950 leading-none">
                Заявка № <span className="font-mono">{scenario.number}</span>
              </h1>

              <button
                type="button"
                onClick={() => onCopy(scenario.number, 'order-number')}
                className="no-print inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-zinc-600 hover:text-zinc-950 bg-zinc-100 hover:bg-zinc-200/80 transition cursor-pointer"
                title="Скопировать номер заявки"
              >
                {copiedField === 'order-number' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="text-emerald-800">Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Копировать №</span>
                  </>
                )}
              </button>

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium border ${paymentMeta.tagClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${paymentMeta.dotClass}`} />
                {paymentMeta.label}
              </span>
            </div>

            <p className="text-xs text-zinc-500 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Поступила: {scenario.createdAt}</span>
              <span className="text-zinc-300">•</span>
              <span>Обновлена: {scenario.updatedAt}</span>
              <span className="text-zinc-300">•</span>
              <span>Поставщик: {scenario.supplier.name}</span>
            </p>
          </div>

          {/* Панель прикладных B2B-действий */}
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPrintSpec}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-300 transition cursor-pointer"
              title="Распечатать спецификацию для внутреннего согласования"
            >
              <Printer className="w-3.5 h-3.5 text-zinc-500" />
              <span className="hidden sm:inline">Печать КП</span>
            </button>

            <button
              type="button"
              onClick={onShareWithAccounting}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-300 transition cursor-pointer"
              title="Скопировать сводку и ссылку на заявку для передачи в бухгалтерию"
            >
              <Share2 className="w-3.5 h-3.5 text-zinc-500" />
              <span className="hidden sm:inline">В бухгалтерию</span>
            </button>

            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-zinc-800 bg-white hover:bg-zinc-50 border border-zinc-300 transition cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-zinc-500" />
              <span>Связь с инженером</span>
              {messagesCount > 0 && (
                <span className="font-mono text-[11px] font-semibold px-1.5 py-0.2 rounded bg-zinc-900 text-white">
                  {messagesCount}
                </span>
              )}
            </button>

            {scenario.invoice.available ? (
              <div className="inline-flex items-center rounded-md shadow-2xs">
                <button
                  type="button"
                  onClick={onOpenPdfPreview}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-l-md text-xs font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200 border border-r-0 border-zinc-300 transition cursor-pointer"
                  title="Открыть предпросмотр PDF-счёта прямо в кабинете"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Просмотр</span>
                </button>
                <button
                  type="button"
                  onClick={onDownloadInvoice}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-r-md text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 border border-zinc-900 transition cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Скачать счёт PDF</span>
                </button>
              </div>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium text-zinc-400 bg-zinc-100 border border-zinc-200 cursor-not-allowed"
                title="Счёт формируется после подбора позиций"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Счёт не сформирован</span>
              </span>
            )}
          </div>
        </div>

        {/* ABOVE-THE-FOLD: 4-ячеечный паспорт заявки (сразу виден и на десктопе, и на смартфоне) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200 rounded-lg bg-[#FAFAFA] divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 overflow-hidden">
          {/* Ячейка 1: Подбор позиций (10-сегментный технический индикатор) */}
          <div className="p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
              <span>Обработка спецификации</span>
              <span className="font-mono font-semibold text-zinc-900">
                {metrics.matchedCount}/{metrics.totalCount}
              </span>
            </div>
            {/* 10 сегментов = 10 позиций заявки */}
            <div
              className="grid grid-cols-10 gap-1"
              aria-label={`Подобрано ${metrics.matchedCount} из ${metrics.totalCount} позиций`}
            >
              {scenario.items.map((item) => (
                <span
                  key={item.id}
                  title={`Поз. №${item.id}: ${item.clientName} — ${
                    item.status === 'matched' ? 'Подобрано' : 'Ожидает подбора'
                  }`}
                  className={`h-2 rounded-[2px] ${
                    item.status === 'matched'
                      ? 'bg-zinc-900'
                      : 'bg-amber-400/70 border border-amber-500/60'
                  }`}
                />
              ))}
            </div>
            <div className="text-xs text-zinc-600">
              {metrics.pendingCount > 0 ? (
                <span>
                  Готово <strong>{metrics.matchedCount}</strong>, на подборе:{' '}
                  <strong className="text-amber-800">{metrics.pendingCount} поз.</strong>
                </span>
              ) : (
                <span className="text-emerald-800 font-medium">
                  Все 10 позиций сопоставлены
                </span>
              )}
            </div>
          </div>

          {/* Ячейка 2: Оцененная стоимость (динамический расчёт) */}
          <div className="p-3.5 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
              <span>
                {metrics.hasPendingItems ? 'Предварительная сумма' : 'Итого по заявке'}
              </span>
              <span className="text-[10px] font-mono text-zinc-400">БЕЗ НДС</span>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-zinc-950 tabular-nums">
              {metrics.matchedCount > 0
                ? formatRubles(metrics.matchedTotalKopecks)
                : 'На расчёте'}
            </div>
            <div className="text-xs text-zinc-600">
              {metrics.hasPendingItems && metrics.matchedCount > 0 ? (
                <span className="text-amber-900">
                  По {metrics.matchedCount} поз. · <strong>изменится после поз. №10</strong>
                </span>
              ) : metrics.matchedCount === 0 ? (
                <span>Ожидается расчёт инженером</span>
              ) : (
                <span>Финальная сумма по 10 позициям</span>
              )}
            </div>
          </div>

          {/* Ячейка 3: Статус оплаты и документ счёта */}
          <div className="p-3.5 space-y-1 border-t lg:border-t-0 border-zinc-200">
            <div className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
              Расчёты и счёт
            </div>
            <div className="text-sm font-semibold text-zinc-900 flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${paymentMeta.dotClass}`} />
              <span>{paymentMeta.label}</span>
            </div>
            <div className="text-xs text-zinc-600">
              {scenario.invoice.available ? (
                <span>
                  Счёт <span className="font-mono font-medium">{scenario.invoice.number}</span>{' '}
                  ({scenario.invoice.validUntil})
                </span>
              ) : (
                <span>{paymentMeta.subtext}</span>
              )}
            </div>
          </div>

          {/* Ячейка 4: Логистика и отгрузка */}
          <div className="p-3.5 space-y-1 border-t lg:border-t-0 border-zinc-200">
            <div className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
              График отгрузки
            </div>
            <div className="text-sm font-semibold text-zinc-900">
              {scenario.shipmentTracking
                ? scenario.shipmentTracking.waybillNumber
                : metrics.shippingGroups.length > 0
                ? `${metrics.shippingGroups.length} складские волны`
                : 'Уточняется при подборе'}
            </div>
            <div className="text-xs text-zinc-600 truncate">
              {scenario.shipmentTracking
                ? `Отгружено ${scenario.shipmentTracking.shippedAt}`
                : metrics.shippingGroups.length > 0
                ? '2–3 р.д. (склад) и 5–7 р.д. (заказ)'
                : 'После подтверждения остатков'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
