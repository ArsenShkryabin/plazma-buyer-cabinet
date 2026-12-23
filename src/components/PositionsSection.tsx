import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  X,
  MessageSquarePlus,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';
import type { OrderItem } from '../types';
import type { OrderMetrics } from '../utils/format';
import {
  extractTechMatchTags,
  formatRubles,
  exportItemsToCsv,
} from '../utils/format';

interface PositionsSectionProps {
  orderNumber: string;
  items: OrderItem[];
  metrics: OrderMetrics;
  onSelectItem: (item: OrderItem) => void;
  onNotify: (message: string) => void;
}

type StatusFilter = 'all' | 'matched' | 'pending';
type SortMode = 'id_asc' | 'pending_first' | 'sum_desc' | 'sum_asc';

export function PositionsSection({
  orderNumber,
  items,
  metrics,
  onSelectItem,
  onNotify,
}: PositionsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [etaFilter, setEtaFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('id_asc');

  const availableEtas = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.shippingEta) set.add(item.shippingEta);
    }
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = items.filter((item) => {
      if (statusFilter === 'matched' && item.status !== 'matched') return false;
      if (statusFilter === 'pending' && item.status !== 'pending') return false;
      if (etaFilter !== 'all' && item.shippingEta !== etaFilter) return false;

      if (!q) return true;
      const inClient = item.clientName.toLowerCase().includes(q);
      const inSupplier = item.supplierName?.toLowerCase().includes(q) ?? false;
      const inSku = item.supplierSku?.toLowerCase().includes(q) ?? false;
      const inId = String(item.id) === q || `0${item.id}` === q;
      return inClient || inSupplier || inSku || inId;
    });

    const sorted = [...base];
    sorted.sort((a, b) => {
      if (sortMode === 'pending_first') {
        if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
        return a.id - b.id;
      }
      if (sortMode === 'sum_desc') {
        const sumA = a.lineTotalKopecks ?? -1;
        const sumB = b.lineTotalKopecks ?? -1;
        return sumB - sumA || a.id - b.id;
      }
      if (sortMode === 'sum_asc') {
        const sumA = a.lineTotalKopecks ?? Number.MAX_SAFE_INTEGER;
        const sumB = b.lineTotalKopecks ?? Number.MAX_SAFE_INTEGER;
        return sumA - sumB || a.id - b.id;
      }
      return a.id - b.id;
    });

    return sorted;
  }, [items, searchQuery, statusFilter, etaFilter, sortMode]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setEtaFilter('all');
    setSortMode('id_asc');
  };

  const handleExportCsv = () => {
    exportItemsToCsv(orderNumber, items);
    onNotify(`Ведомость позиций заявки №${orderNumber} выгружена в CSV`);
  };

  return (
    <section
      aria-label="Спецификация товарных позиций"
      className="bg-white rounded-lg border border-zinc-200 print-flat overflow-hidden"
    >
      {/* Верхняя панель спецификации: заголовок, табы, поиск, сортировка и CSV */}
      <div className="p-4 sm:p-5 border-b border-zinc-200 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-950">
              Ведомость сопоставления номенклатуры
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Сопоставление исходных строк вашей заявки с номенклатурой поставщика, техническими эквивалентами и сроками отгрузки
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="no-print inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-md text-xs font-medium text-zinc-700 bg-[#FAFAFA] hover:bg-zinc-100 border border-zinc-300 transition cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-zinc-500" />
            <span>Экспорт в Excel (CSV)</span>
          </button>
        </div>

        {/* Инструменты фильтрации, поиска и сортировки */}
        <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          {/* Сегментированные вкладки фильтра */}
          <div className="inline-flex flex-wrap items-center p-0.5 rounded-md bg-zinc-100 border border-zinc-200/80 w-fit">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white text-zinc-950 shadow-2xs font-semibold'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Все <span className="font-mono text-[11px] text-zinc-400 ml-0.5">{items.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('matched')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                statusFilter === 'matched'
                  ? 'bg-white text-zinc-950 shadow-2xs font-semibold'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Подобрано{' '}
              <span className="font-mono text-[11px] text-emerald-700 ml-0.5">
                {metrics.matchedCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('pending')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                statusFilter === 'pending'
                  ? 'bg-white text-zinc-950 shadow-2xs font-semibold'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              На подборе{' '}
              <span className="font-mono text-[11px] text-amber-700 ml-0.5">
                {metrics.pendingCount}
              </span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 lg:justify-end">
            {/* Строка поиска */}
            <div className="relative flex-1 lg:max-w-xs">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Фильтр по названию, Ду/DN, DEMO-..."
                aria-label="Поиск по товарным позициям"
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-md border border-zinc-300 bg-white focus:outline-none focus:border-zinc-900 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  aria-label="Очистить поиск"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Селектор сортировки */}
            <div className="inline-flex items-center gap-1.5 shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400 shrink-0 hidden sm:block" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Сортировка позиций"
                className="py-1.5 px-2.5 text-xs rounded-md border border-zinc-300 bg-white text-zinc-700 focus:outline-none focus:border-zinc-900 cursor-pointer"
              >
                <option value="id_asc">По порядку заявки (01–10)</option>
                <option value="pending_first">Сначала на подборе</option>
                <option value="sum_desc">По сумме: по убыванию</option>
                <option value="sum_asc">По сумме: по возрастанию</option>
              </select>
            </div>
          </div>
        </div>

        {/* Фильтр по партиям отгрузки */}
        {availableEtas.length > 1 && (
          <div className="no-print flex flex-wrap items-center gap-1.5 text-xs pt-0.5">
            <span className="text-zinc-500">Партия отгрузки:</span>
            <button
              type="button"
              onClick={() => setEtaFilter('all')}
              className={`px-2 py-0.5 rounded border text-[11px] font-medium transition cursor-pointer ${
                etaFilter === 'all'
                  ? 'bg-zinc-900 text-white border-zinc-900'
                  : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
              }`}
            >
              Все сроки
            </button>
            {availableEtas.map((eta) => (
              <button
                key={eta}
                type="button"
                onClick={() => setEtaFilter(eta)}
                className={`px-2 py-0.5 rounded border text-[11px] font-medium transition cursor-pointer ${
                  etaFilter === eta
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                }`}
              >
                {eta}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Если фильтр ничего не нашёл */}
      {filteredItems.length === 0 ? (
        <div className="p-10 text-center space-y-2.5">
          <p className="text-sm font-semibold text-zinc-800">
            Нет позиций, совпадающих с условиями фильтра
          </p>
          <p className="text-xs text-zinc-500">
            Проверьте написание диаметра (например, DN110 или DN160) либо сбросьте отбор.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 transition cursor-pointer"
          >
            Показать все позиции ({items.length})
          </button>
        </div>
      ) : (
        <>
          {/* ДЕСКТОПНАЯ ИНЖЕНЕРНАЯ ВЕДОМОСТЬ (lg+) */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-zinc-200 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="py-2.5 pl-5 pr-2 w-11">№</th>
                  <th className="py-2.5 px-3 w-[31%]">Запрос покупателя (по заявке)</th>
                  <th className="py-2.5 px-3 w-[37%]">Предложение поставщика и сверка параметров</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Кол-во</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Цена, ₽</th>
                  <th className="py-2.5 pr-5 pl-3 text-right whitespace-nowrap">Сумма, ₽</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-200 text-[13px]">
                {filteredItems.map((item) => {
                  const isMatched =
                    item.status === 'matched' &&
                    item.unitPriceKopecks !== null &&
                    item.lineTotalKopecks !== null;
                  const techTags = extractTechMatchTags(
                    item.clientName,
                    item.supplierName
                  );

                  return (
                    <tr
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className={`group transition cursor-pointer ${
                        isMatched
                          ? 'bg-white hover:bg-zinc-50/90'
                          : 'bg-pending-hatch hover:bg-amber-50/40'
                      }`}
                    >
                      {/* Индекс строки */}
                      <td
                        className={`py-3.5 pl-5 pr-2 align-top font-mono text-xs ${
                          isMatched
                            ? 'text-zinc-400'
                            : 'text-amber-800 font-semibold border-l-3 border-l-amber-500'
                        }`}
                      >
                        {String(item.id).padStart(2, '0')}
                      </td>

                      {/* Позиция из заявки клиента */}
                      <td className="py-3.5 px-3 align-top">
                        <div className="text-zinc-700 break-words leading-snug">
                          {item.clientName}
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-1">
                          Запрошено: {item.quantity} {item.unit}
                        </div>
                      </td>

                      {/* Предложенная позиция поставщика + теги сверки */}
                      <td className="py-3.5 px-3 align-top">
                        {isMatched ? (
                          <div className="space-y-1.5">
                            <div className="font-semibold text-zinc-950 break-words leading-snug">
                              {item.supplierName}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500">
                              {item.supplierSku && (
                                <span className="font-mono text-zinc-800 bg-zinc-100 border border-zinc-200 px-1.5 py-0.2 rounded">
                                  Код: {item.supplierSku}
                                </span>
                              )}
                              {techTags.map((tag) => (
                                <span
                                  key={tag}
                                  title="Параметр заявки сверен с номенклатурой поставщика"
                                  className="font-mono text-[10px] text-emerald-900 bg-emerald-50/80 border border-emerald-200/80 px-1.5 py-0.2 rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            {item.shippingEta && (
                              <div className="text-[11px] text-zinc-500">
                                Отгрузка: <span className="text-zinc-700">{item.shippingEta}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-950">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              <span>Ожидает подбора номенклатуры</span>
                            </div>
                            <p className="text-xs text-zinc-600 leading-relaxed">
                              Инженер уточняет наличие и цену у поставщиков. Строка ещё не оценена и в текущий счёт не входит (не является бесплатной позицией).
                            </p>
                            <span className="no-print inline-flex items-center gap-1 text-[11px] font-medium text-zinc-800 underline underline-offset-2 pt-0.5">
                              <MessageSquarePlus className="w-3 h-3" />
                              Указать допустимый аналог или комментарий
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Количество */}
                      <td className="py-3.5 px-3 align-top text-right whitespace-nowrap font-mono text-xs font-medium text-zinc-800 tabular-nums">
                        {item.quantity} {item.unit}
                      </td>

                      {/* Цена за ед. */}
                      <td className="py-3.5 px-3 align-top text-right whitespace-nowrap font-mono text-xs tabular-nums">
                        {isMatched ? (
                          <span className="text-zinc-700">
                            {formatRubles(item.unitPriceKopecks!, true)}
                          </span>
                        ) : (
                          <span className="font-sans text-[11px] font-medium text-amber-900 bg-amber-100/80 border border-amber-300/70 px-1.5 py-0.5 rounded">
                            На расчёте
                          </span>
                        )}
                      </td>

                      {/* Сумма по позиции */}
                      <td className="py-3.5 pr-5 pl-3 align-top text-right whitespace-nowrap font-mono text-xs tabular-nums">
                        <div className="flex items-center justify-end gap-1">
                          {isMatched ? (
                            <span className="font-semibold text-zinc-950">
                              {formatRubles(item.lineTotalKopecks!, true)}
                            </span>
                          ) : (
                            <span className="font-sans text-[11px] text-zinc-500">
                              Не в счёте
                            </span>
                          )}
                          <ChevronRight className="no-print w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-700 transition shrink-0" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Бухгалтерский подвал спецификации (tfoot) */}
              <tfoot className="bg-[#FAFAFA] border-t-2 border-zinc-300 text-xs">
                {metrics.hasPendingItems && (
                  <tr className="border-b border-zinc-200 text-amber-950 bg-amber-50/40">
                    <td colSpan={4} className="py-2.5 pl-5 pr-3">
                      <span className="font-semibold">
                        Необработанные позиции ({metrics.pendingCount} из {metrics.totalCount}):
                      </span>{' '}
                      стоимость уточняется и будет добавлена после завершения подбора
                    </td>
                    <td colSpan={2} className="py-2.5 pr-5 pl-3 text-right font-mono font-medium">
                      Уточняется
                    </td>
                  </tr>
                )}
                <tr>
                  <td colSpan={4} className="py-3.5 pl-5 pr-3 text-zinc-700">
                    <div className="font-bold text-zinc-950 text-sm">
                      {metrics.hasPendingItems
                        ? `Итого по оценённым позициям (${metrics.matchedCount} из ${metrics.totalCount})`
                        : `Итого по спецификации (${metrics.matchedCount} из ${metrics.totalCount})`}
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      Отдельное начисление НДС не предусмотрено
                      {metrics.hasPendingItems &&
                        ' · Предварительная сумма (может увеличиться после расчёта оставшихся позиций)'}
                    </div>
                  </td>
                  <td
                    colSpan={2}
                    className="py-3.5 pr-5 pl-3 text-right font-mono text-base font-bold text-zinc-950 tabular-nums"
                  >
                    {metrics.matchedCount > 0
                      ? formatRubles(metrics.matchedTotalKopecks, true)
                      : '—'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* МОБИЛЬНЫЙ И ПЛАНШЕТНЫЙ СПИСОК КАРТОЧЕК (<lg) */}
          <div className="lg:hidden divide-y divide-zinc-200">
            {filteredItems.map((item) => {
              const isMatched =
                item.status === 'matched' &&
                item.unitPriceKopecks !== null &&
                item.lineTotalKopecks !== null;
              const techTags = extractTechMatchTags(
                item.clientName,
                item.supplierName
              );

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className={`p-4 space-y-3 transition cursor-pointer ${
                    isMatched
                      ? 'bg-white active:bg-zinc-50'
                      : 'bg-pending-hatch border-l-3 border-l-amber-500'
                  }`}
                >
                  {/* Шапка карточки */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-zinc-600">
                        #{String(item.id).padStart(2, '0')}
                      </span>
                      {isMatched ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                          Подобрано
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">
                          Ожидает подбора
                        </span>
                      )}
                      {item.supplierSku && (
                        <span className="font-mono text-[11px] text-zinc-500">
                          {item.supplierSku}
                        </span>
                      )}
                    </div>

                    <span className="font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                      {item.quantity} {item.unit}
                    </span>
                  </div>

                  {/* Сопоставление: Заявка -> Поставщик */}
                  <div className="border border-zinc-200 rounded-md overflow-hidden bg-white">
                    <div className="px-3 py-2 bg-[#FAFAFA] border-b border-zinc-200">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                        Запрос в вашей заявке
                      </div>
                      <div className="text-xs text-zinc-700 break-words mt-0.5">
                        {item.clientName}
                      </div>
                    </div>

                    <div className="px-3 py-2.5 space-y-1.5">
                      {isMatched ? (
                        <>
                          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                            Предложение поставщика
                          </div>
                          <div className="text-xs font-semibold text-zinc-950 break-words">
                            {item.supplierName}
                          </div>
                          {techTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {techTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="font-mono text-[10px] text-emerald-900 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-xs text-amber-950 leading-relaxed">
                          <strong>Подбирается поставщиком.</strong> Отсутствие цены не означает бесплатную поставку — стоимость будет добавлена после расчёта.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Подвал карточки: Срок + Цена и Сумма */}
                  {isMatched ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-zinc-500 text-[11px]">
                        Отгрузка: {item.shippingEta}
                      </span>
                      <div className="font-mono tabular-nums ml-auto">
                        <span className="text-zinc-500 text-[11px] mr-2">
                          {formatRubles(item.unitPriceKopecks!, true)}/{item.unit}
                        </span>
                        <span className="font-bold text-zinc-950">
                          {formatRubles(item.lineTotalKopecks!, true)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-[11px] text-amber-900 font-medium">
                      <span>Цена и срок отгрузки: на расчёте</span>
                      <span className="font-mono">Не включено в итог</span>
                    </div>
                  )}
                </article>
              );
            })}

            {/* Мобильный подвал итога сразу под карточками */}
            <div className="p-4 bg-[#FAFAFA] space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-700">
                  Оценено ({metrics.matchedCount} из {metrics.totalCount} поз.):
                </span>
                <span className="font-mono text-lg font-bold text-zinc-950 tabular-nums">
                  {metrics.matchedCount > 0
                    ? formatRubles(metrics.matchedTotalKopecks)
                    : 'На расчёте'}
                </span>
              </div>
              {metrics.hasPendingItems && metrics.matchedCount > 0 && (
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  Итог предварительный: ещё {metrics.pendingCount} поз. в подборе, после её оценки общая сумма увеличится.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
