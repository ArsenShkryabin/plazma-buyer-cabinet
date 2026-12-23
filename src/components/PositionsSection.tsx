import { useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  Clock,
  CheckCircle2,
  Truck,
  Download,
  X,
  ChevronRight,
  HelpCircle,
} from 'lucide-react';
import type { OrderItem } from '../types';
import { formatRubles, exportItemsToCsv } from '../utils/format';

interface PositionsSectionProps {
  orderNumber: string;
  items: OrderItem[];
  onSelectItem: (item: OrderItem) => void;
  onNotify: (message: string) => void;
}

type StatusFilter = 'all' | 'matched' | 'pending';

export function PositionsSection({
  orderNumber,
  items,
  onSelectItem,
  onNotify,
}: PositionsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [etaFilter, setEtaFilter] = useState<string>('all');

  const matchedCount = useMemo(
    () => items.filter((i) => i.status === 'matched').length,
    [items]
  );
  const pendingCount = items.length - matchedCount;

  const availableEtas = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.shippingEta) set.add(item.shippingEta);
    }
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === 'matched' && item.status !== 'matched') return false;
      if (statusFilter === 'pending' && item.status !== 'pending') return false;
      if (etaFilter !== 'all' && item.shippingEta !== etaFilter) return false;

      if (!q) return true;
      const inClient = item.clientName.toLowerCase().includes(q);
      const inSupplier = item.supplierName?.toLowerCase().includes(q) ?? false;
      const inSku = item.supplierSku?.toLowerCase().includes(q) ?? false;
      const inId = String(item.id) === q;
      return inClient || inSupplier || inSku || inId;
    });
  }, [items, searchQuery, statusFilter, etaFilter]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setEtaFilter('all');
  };

  const handleExportCsv = () => {
    exportItemsToCsv(orderNumber, items);
    onNotify(`Спецификация заявки №${orderNumber} скачана в CSV`);
  };

  return (
    <section
      aria-label="Товарные позиции заявки"
      className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
    >
      {/* Шапка секции + поиск и фильтры */}
      <div className="p-5 sm:p-6 border-b border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Товарные позиции заявки
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Сопоставление позиций из вашей заявки с подобранной номенклатурой поставщика
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Выгрузить таблицу (CSV)</span>
          </button>
        </div>

        {/* Поиск + фильтры */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по названию в заявке, товару поставщика или артикулу (DEMO-001)..."
              className="w-full pl-9 pr-8 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 bg-slate-50/50 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Очистить поиск"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Фильтры по статусу подбора */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Все ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('matched')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === 'matched'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              Подобраны ({matchedCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === 'pending'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              В подборе ({pendingCount})
            </button>
          </div>
        </div>

        {/* Дополнительный фильтр по сроку отгрузки */}
        {availableEtas.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
            <span className="text-slate-500 mr-1">Срок отгрузки:</span>
            <button
              type="button"
              onClick={() => setEtaFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                etaFilter === 'all'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Любой срок
            </button>
            {availableEtas.map((eta) => (
              <button
                key={eta}
                type="button"
                onClick={() => setEtaFilter(eta)}
                className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                  etaFilter === eta
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {eta}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Пустое состояние при фильтрации */}
      {filteredItems.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="text-slate-700 font-medium">
            По вашему запросу позиции не найдены
          </p>
          <p className="text-xs text-slate-500">
            Попробуйте изменить поисковый запрос или сбросить активные фильтры.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition cursor-pointer"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* ДЕСКТОПНАЯ ТАБЛИЦА (lg+) */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 pl-6 pr-3 w-12">№</th>
                  <th className="py-3.5 px-3 w-[34%]">Позиция в вашей заявке</th>
                  <th className="py-3.5 px-3 w-[34%]">Предложенный товар поставщика</th>
                  <th className="py-3.5 px-3 text-right whitespace-nowrap">Кол-во</th>
                  <th className="py-3.5 px-3 text-right whitespace-nowrap">Цена за ед.</th>
                  <th className="py-3.5 pr-6 pl-3 text-right whitespace-nowrap">Сумма</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {filteredItems.map((item) => {
                  const isMatched =
                    item.status === 'matched' &&
                    item.unitPriceKopecks !== null &&
                    item.lineTotalKopecks !== null;

                  return (
                    <tr
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className={`group transition cursor-pointer ${
                        isMatched
                          ? 'hover:bg-blue-50/40 bg-white'
                          : 'bg-amber-50/35 hover:bg-amber-50/70'
                      }`}
                    >
                      <td className="py-4 pl-6 pr-3 align-top font-mono text-xs text-slate-400">
                        {item.id}
                      </td>

                      {/* Исходная позиция заявки клиента */}
                      <td className="py-4 px-3 align-top">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <span className="inline-block text-[11px] font-medium text-slate-400">
                              Запрошено клиентом
                            </span>
                            <p className="font-medium text-slate-800 break-words leading-snug">
                              {item.clientName}
                            </p>
                          </div>
                          <ArrowRight
                            className={`w-4 h-4 shrink-0 mt-5 transition-transform group-hover:translate-x-0.5 ${
                              isMatched ? 'text-blue-500' : 'text-amber-400'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </td>

                      {/* Предложенный товар поставщика + артикул + срок отгрузки */}
                      <td className="py-4 px-3 align-top">
                        {isMatched ? (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                                <CheckCircle2 className="w-3 h-3" />
                                Подобрано
                              </span>
                              {item.supplierSku && (
                                <span className="font-mono text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                                  Арт: {item.supplierSku}
                                </span>
                              )}
                            </div>

                            <p className="font-semibold text-slate-900 break-words leading-snug">
                              {item.supplierName}
                            </p>

                            {item.shippingEta && (
                              <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                                <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Отгрузка: {item.shippingEta}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-3 space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                              <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                              <span>Ожидает подбора поставщика</span>
                            </div>
                            <p className="text-xs text-amber-800/90 leading-relaxed">
                              Менеджер подбирает совместимый товар и уточняет срок поставки. Позиция пока не включена в счёт (это не бесплатный товар).
                            </p>
                          </div>
                        )}
                      </td>

                      {/* Количество и ед. изм. */}
                      <td className="py-4 px-3 align-top text-right whitespace-nowrap font-medium text-slate-800 tabular-nums">
                        {item.quantity} {item.unit}
                      </td>

                      {/* Цена за единицу */}
                      <td className="py-4 px-3 align-top text-right whitespace-nowrap tabular-nums">
                        {isMatched ? (
                          <span className="text-slate-700 font-medium">
                            {formatRubles(item.unitPriceKopecks!, true)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
                            Уточняется
                          </span>
                        )}
                      </td>

                      {/* Сумма по строке */}
                      <td className="py-4 pr-6 pl-3 align-top text-right whitespace-nowrap tabular-nums">
                        <div className="flex items-center justify-end gap-1.5">
                          {isMatched ? (
                            <span className="font-bold text-slate-900">
                              {formatRubles(item.lineTotalKopecks!, true)}
                            </span>
                          ) : (
                            <span
                              className="text-xs font-medium text-slate-400"
                              title="Сумма появится после подбора предложения"
                            >
                              Не в итоге
                            </span>
                          )}
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 transition shrink-0" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* МОБИЛЬНЫЕ И ПЛАНШЕТНЫЕ КАРТОЧКИ (<lg) */}
          <div className="lg:hidden divide-y divide-slate-200">
            {filteredItems.map((item) => {
              const isMatched =
                item.status === 'matched' &&
                item.unitPriceKopecks !== null &&
                item.lineTotalKopecks !== null;

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className={`p-4 sm:p-5 space-y-3.5 transition cursor-pointer ${
                    isMatched
                      ? 'bg-white active:bg-slate-50'
                      : 'bg-amber-50/40 active:bg-amber-50/80'
                  }`}
                >
                  {/* Верхняя строка карточки: номер + бейдж статуса + количество */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        Позиция №{item.id}
                      </span>
                      {isMatched ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="w-3 h-3" />
                          Подобрано
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md">
                          <Clock className="w-3 h-3" />
                          В подборе
                        </span>
                      )}
                    </div>

                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {item.quantity} {item.unit}
                    </span>
                  </div>

                  {/* Блок сопоставления: Ваша заявка -> Предложение поставщика */}
                  <div className="rounded-xl border border-slate-200/90 overflow-hidden">
                    <div className="bg-slate-50/90 px-3.5 py-2.5 border-b border-slate-200/80">
                      <div className="text-[11px] font-medium text-slate-500">
                        В вашей заявке:
                      </div>
                      <div className="text-sm font-medium text-slate-800 break-words mt-0.5">
                        {item.clientName}
                      </div>
                    </div>

                    <div className="px-3.5 py-2.5 bg-white">
                      {isMatched ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-[11px] font-semibold text-blue-700">
                              Предложение поставщика:
                            </span>
                            {item.supplierSku && (
                              <span className="font-mono text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                {item.supplierSku}
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-semibold text-slate-900 break-words">
                            {item.supplierName}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-2 text-xs text-amber-900 py-1">
                          <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            Товар поставщика подбирается. Отсутствие цены не означает бесплатную позицию — стоимость будет добавлена после расчёта.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Нижняя панель: Цена / Сумма / Срок отгрузки */}
                  {isMatched ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{item.shippingEta}</span>
                      </div>
                      <div className="text-right tabular-nums ml-auto">
                        <span className="text-slate-500 mr-2">
                          {formatRubles(item.unitPriceKopecks!, true)} / {item.unit}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {formatRubles(item.lineTotalKopecks!, true)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-amber-800 bg-amber-100/60 px-3 py-2 rounded-lg">
                      <span>Цена и срок отгрузки: уточняются</span>
                      <span className="font-semibold">Не включено в итог</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
