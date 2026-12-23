import {
  Building,
  UserCheck,
  Copy,
  Check,
  Mail,
  Phone,
  MapPin,
  Info,
  MessageSquareText,
} from 'lucide-react';
import type { PayerInfo, SupplierInfo } from '../types';

interface RequisitesSectionProps {
  payer: PayerInfo;
  supplier: SupplierInfo;
  copiedField: string | null;
  onCopy: (text: string, label: string) => void;
  onOpenChat: () => void;
}

export function RequisitesSection({
  payer,
  supplier,
  copiedField,
  onCopy,
  onOpenChat,
}: RequisitesSectionProps) {
  return (
    <section
      aria-label="Реквизиты покупателя и контакты поставщика"
      className="grid grid-cols-1 md:grid-cols-2 gap-5"
    >
      {/* Карточка покупателя / плательщика из учебных данных */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Покупатель и плательщик
              </span>
              <h3 className="text-base font-bold text-slate-900">{payer.name}</h3>
            </div>
          </div>

          {payer.isFictional && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
              Учебные данные
            </span>
          )}
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
            <dt className="text-slate-500">ИНН / КПП</dt>
            <dd className="mt-1 flex items-center justify-between gap-2 font-mono font-semibold text-slate-900">
              <span>
                {payer.inn} / {payer.kpp}
              </span>
              <button
                type="button"
                onClick={() => onCopy(`${payer.inn} / ${payer.kpp}`, 'payer-inn')}
                className="text-slate-400 hover:text-blue-600 transition cursor-pointer"
                title="Скопировать ИНН и КПП"
              >
                {copiedField === 'payer-inn' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </dd>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
            <dt className="text-slate-500">Email для счетов и УПД</dt>
            <dd className="mt-1 flex items-center justify-between gap-2 font-medium text-slate-900">
              <span className="inline-flex items-center gap-1.5 break-all">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {payer.email}
              </span>
              <button
                type="button"
                onClick={() => onCopy(payer.email, 'payer-email')}
                className="text-slate-400 hover:text-blue-600 transition cursor-pointer"
                title="Скопировать email"
              >
                {copiedField === 'payer-email' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </dd>
          </div>

          <div className="sm:col-span-2 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
            <dt className="text-slate-500">Юридический адрес / адрес доставки</dt>
            <dd className="mt-1 flex items-center gap-1.5 font-medium text-slate-800">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{payer.address}</span>
            </dd>
          </div>
        </dl>

        <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>{payer.note}</span>
        </div>
      </div>

      {/* Карточка поставщика и ответственного менеджера */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Поставщик и сопровождение заявки
              </span>
              <h3 className="text-base font-bold text-slate-900">{supplier.name}</h3>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70 space-y-2 text-xs">
            <div>
              <div className="font-semibold text-slate-900 text-sm">
                {supplier.managerName}
              </div>
              <div className="text-slate-500">{supplier.managerRole}</div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-slate-700">
              <a
                href={`mailto:${supplier.managerEmail}`}
                className="inline-flex items-center gap-1.5 hover:text-blue-600 transition"
              >
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{supplier.managerEmail}</span>
              </a>
              <a
                href={`tel:${supplier.managerPhone}`}
                className="inline-flex items-center gap-1.5 hover:text-blue-600 transition"
              >
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{supplier.managerPhone}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-slate-400">{supplier.note}</span>
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition cursor-pointer shrink-0"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Написать по заявке</span>
          </button>
        </div>
      </div>
    </section>
  );
}
