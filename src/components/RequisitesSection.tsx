import { Copy, Check, Mail, Phone, MessageSquare } from 'lucide-react';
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
      aria-label="Реквизиты сторон по заявке"
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
    >
      {/* Карточка плательщика / покупателя */}
      <div className="bg-white rounded-lg border border-zinc-200 print-flat overflow-hidden">
        <div className="px-4 py-2.5 bg-[#FAFAFA] border-b border-zinc-200 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Покупатель / Плательщик
          </span>
          {payer.isFictional && (
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
              Учебные реквизиты
            </span>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-3 text-xs">
          <div className="text-base font-bold text-zinc-950">{payer.name}</div>

          <dl className="divide-y divide-zinc-200 border border-zinc-200 rounded-md">
            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <dt className="text-zinc-500">ИНН / КПП</dt>
              <dd className="flex items-center gap-2 font-mono font-semibold text-zinc-900">
                <span>
                  {payer.inn} / {payer.kpp}
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(`${payer.inn} / ${payer.kpp}`, 'payer-inn')}
                  className="no-print text-zinc-400 hover:text-zinc-900 transition cursor-pointer"
                  title="Скопировать ИНН и КПП"
                >
                  {copiedField === 'payer-inn' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </dd>
            </div>

            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <dt className="text-zinc-500">Адрес</dt>
              <dd className="font-medium text-zinc-800 text-right">{payer.address}</dd>
            </div>

            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <dt className="text-zinc-500">Email для документов</dt>
              <dd className="flex items-center gap-2 font-mono text-zinc-800">
                <span>{payer.email}</span>
                <button
                  type="button"
                  onClick={() => onCopy(payer.email, 'payer-email')}
                  className="no-print text-zinc-400 hover:text-zinc-900 transition cursor-pointer"
                  title="Скопировать email плательщика"
                >
                  {copiedField === 'payer-email' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </dd>
            </div>
          </dl>

          <p className="text-[11px] text-zinc-400">{payer.note}</p>
        </div>
      </div>

      {/* Карточка поставщика и ответственного инженера */}
      <div className="bg-white rounded-lg border border-zinc-200 print-flat overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 bg-[#FAFAFA] border-b border-zinc-200 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Поставщик и ответственный инженер
          </span>
          <span className="font-mono text-[10px] text-zinc-400">B2B СНАБЖЕНИЕ</span>
        </div>

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4 text-xs">
          <div className="space-y-3">
            <div>
              <div className="text-base font-bold text-zinc-950">{supplier.name}</div>
              <div className="text-zinc-500 mt-0.5">{supplier.department}</div>
            </div>

            <div className="border border-zinc-200 rounded-md p-3 bg-[#FAFAFA] space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-zinc-900 text-sm">
                  {supplier.managerName}
                </span>
                <span className="text-[11px] text-zinc-500">{supplier.managerRole}</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-zinc-700 font-mono text-[11px]">
                <a
                  href={`mailto:${supplier.managerEmail}`}
                  className="inline-flex items-center gap-1.5 hover:text-zinc-950 underline-offset-2 hover:underline"
                >
                  <Mail className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{supplier.managerEmail}</span>
                </a>
                <a
                  href={`tel:${supplier.managerPhone}`}
                  className="inline-flex items-center gap-1.5 hover:text-zinc-950"
                >
                  <Phone className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{supplier.managerPhone}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-zinc-400">{supplier.note}</span>
            <button
              type="button"
              onClick={onOpenChat}
              className="no-print inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-900 bg-white hover:bg-zinc-100 border border-zinc-300 transition cursor-pointer shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5 text-zinc-600" />
              <span>Задать вопрос по заявке</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
