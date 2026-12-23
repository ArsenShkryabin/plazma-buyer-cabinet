import {
  FileDown,
  Copy,
  Check,
  MessageSquareText,
  CreditCard,
  Clock,
  CheckCircle2,
  FileClock,
  Building2,
  ShieldAlert,
} from 'lucide-react';
import type { OrderScenario, PaymentStatusId } from '../types';

interface OrderHeaderProps {
  scenario: OrderScenario;
  effectivePaymentStatus: PaymentStatusId;
  copiedField: string | null;
  onCopy: (text: string, label: string) => void;
  onDownloadInvoice: () => void;
  onOpenChat: () => void;
  messagesCount: number;
}

const PAYMENT_BADGE_CONFIG: Record<
  PaymentStatusId,
  {
    label: string;
    className: string;
    icon: typeof CreditCard;
  }
> = {
  not_billed: {
    label: 'Оплата: счёт ещё не выставлен',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Clock,
  },
  unpaid: {
    label: 'Оплата: ожидает оплаты',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: CreditCard,
  },
  checking: {
    label: 'Оплата: платёж на проверке',
    className: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: FileClock,
  },
  paid: {
    label: 'Оплата: оплачено',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: CheckCircle2,
  },
};

export function OrderHeader({
  scenario,
  effectivePaymentStatus,
  copiedField,
  onCopy,
  onDownloadInvoice,
  onOpenChat,
  messagesCount,
}: OrderHeaderProps) {
  const paymentBadge = PAYMENT_BADGE_CONFIG[effectivePaymentStatus];
  const PaymentIcon = paymentBadge.icon;

  return (
    <header className="bg-white border-b border-slate-200">
      {/* Учебный дисклеймер */}
      <div className="bg-amber-50/80 border-b border-amber-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2 text-xs text-amber-900">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              <strong>Учебный прототип кабинета покупателя.</strong> Все реквизиты и счёт{' '}
              <span className="font-mono">{scenario.invoice.number}</span> вымышленные и не
              предназначены для оплаты.
            </span>
          </div>
          <span className="hidden sm:inline text-amber-700 font-medium shrink-0">
            B2B Клиентский портал
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Левая часть: бренд + номер заявки + даты */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <Building2 className="w-4 h-4 text-blue-600" />
                {scenario.supplier.name}
              </span>
              <span>•</span>
              <span>Личный кабинет клиента</span>
              <span>•</span>
              <span>Плательщик: {scenario.payer.name}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Заявка №{' '}
                <span className="font-mono">{scenario.number}</span>
              </h1>

              <button
                type="button"
                onClick={() => onCopy(scenario.number, 'order-number')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                title="Скопировать номер заявки"
              >
                {copiedField === 'order-number' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Копировать №</span>
                  </>
                )}
              </button>

              {/* Отдельная ось оплаты */}
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${paymentBadge.className}`}
              >
                <PaymentIcon className="w-3.5 h-3.5" />
                {paymentBadge.label}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>Создана: {scenario.createdAt}</span>
              <span>Обновлена: {scenario.updatedAt}</span>
              {scenario.invoice.available && (
                <span>
                  Счёт:{' '}
                  <strong className="font-mono text-slate-700">
                    {scenario.invoice.number}
                  </strong>
                  {scenario.invoice.isPreliminary && ' (предварительный по готовым позициям)'}
                </span>
              )}
            </div>
          </div>

          {/* Правая часть: главные кнопки действий в шапке */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 shadow-2xs transition cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4 text-slate-500" />
              <span>Вопрос менеджеру</span>
              {messagesCount > 0 && (
                <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                  {messagesCount}
                </span>
              )}
            </button>

            {scenario.invoice.available ? (
              <button
                type="button"
                onClick={onDownloadInvoice}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-xs transition cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Скачать счёт PDF</span>
              </button>
            ) : (
              <span
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed"
                title="Счёт станет доступен после подбора товаров"
              >
                <FileDown className="w-4 h-4" />
                <span>Счёт формируется</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
