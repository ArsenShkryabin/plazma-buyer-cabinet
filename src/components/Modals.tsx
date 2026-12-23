import { useEffect, useState } from 'react';
import {
  X,
  Send,
  FileDown,
  ExternalLink,
} from 'lucide-react';
import type { BuyerMessage, OrderItem } from '../types';
import { extractTechMatchTags, formatRubles } from '../utils/format';

/**
 * Хук доступности модальных окон: закрытие по Escape и блокировка фонового скролла.
 */
function useModalBehavior(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);
}

/* ================= 1. Карточка позиции заявки ================= */
interface ItemDetailModalProps {
  item: OrderItem | null;
  onClose: () => void;
  onAskAboutItem: (item: OrderItem, question: string) => void;
}

export function ItemDetailModal({
  item,
  onClose,
  onAskAboutItem,
}: ItemDetailModalProps) {
  const [question, setQuestion] = useState('');
  useModalBehavior(item !== null, onClose);

  if (!item) return null;

  const isMatched =
    item.status === 'matched' &&
    item.unitPriceKopecks !== null &&
    item.lineTotalKopecks !== null;
  const techTags = extractTechMatchTags(item.clientName, item.supplierName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    onAskAboutItem(item, question.trim());
    setQuestion('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Строка спецификации №${item.id}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg border border-zinc-300 shadow-2xl max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#FAFAFA] border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-zinc-800">
              Строка спецификации #{String(item.id).padStart(2, '0')}
            </span>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                isMatched
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  : 'bg-amber-50 text-amber-900 border-amber-300'
              }`}
            >
              {isMatched ? 'Подобрано' : 'На подборе'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-900 p-1 rounded cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="border border-zinc-200 rounded-md divide-y divide-zinc-200">
            <div className="p-3 bg-[#FAFAFA]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Наименование в заявке покупателя
              </div>
              <div className="text-sm font-medium text-zinc-900 mt-1 break-words">
                {item.clientName}
              </div>
            </div>

            <div className="p-3 bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Номенклатура поставщика
                </span>
                {item.supplierSku && (
                  <span className="font-mono text-[11px] font-semibold text-zinc-700 bg-zinc-100 px-1.5 py-0.5 rounded">
                    Код: {item.supplierSku}
                  </span>
                )}
              </div>
              {isMatched ? (
                <>
                  <div className="text-sm font-semibold text-zinc-950 break-words">
                    {item.supplierName}
                  </div>
                  {techTags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] text-zinc-500">Сверка параметров:</span>
                      {techTags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[10px] text-emerald-900 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-amber-950 leading-relaxed">
                  Позиция находится в проработке отдела снабжения. Отсутствие стоимости означает, что товар ещё не оценён и не включён в текущий счёт.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 border border-zinc-200 rounded-md divide-x divide-zinc-200 bg-[#FAFAFA] text-center">
            <div className="p-2.5">
              <div className="text-[11px] text-zinc-500">Количество</div>
              <div className="font-mono font-bold text-sm text-zinc-950 mt-0.5">
                {item.quantity} {item.unit}
              </div>
            </div>
            <div className="p-2.5">
              <div className="text-[11px] text-zinc-500">Цена за ед.</div>
              <div className="font-mono font-bold text-sm text-zinc-950 mt-0.5">
                {isMatched ? formatRubles(item.unitPriceKopecks!, true) : 'На расчёте'}
              </div>
            </div>
            <div className="p-2.5">
              <div className="text-[11px] text-zinc-500">Сумма</div>
              <div className="font-mono font-bold text-sm text-zinc-950 mt-0.5">
                {isMatched ? formatRubles(item.lineTotalKopecks!, true) : '—'}
              </div>
            </div>
          </div>

          {item.shippingEta && (
            <div className="text-xs text-zinc-600">
              Срок готовности к отгрузке: <strong className="text-zinc-900">{item.shippingEta}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit} className="pt-3 border-t border-zinc-200 space-y-2">
            <label className="block font-semibold text-zinc-800">
              Уточнение инженеру по строке #{String(item.id).padStart(2, '0')}:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={
                  isMatched
                    ? 'Например: приложите паспорт качества Sinikon к отгрузке'
                    : 'Например: согласуем замену на тройник с переходом 160×110 другого бренда'
                }
                className="flex-1 px-3 py-2 text-xs rounded-md border border-zinc-300 focus:outline-none focus:border-zinc-900"
              />
              <button
                type="submit"
                disabled={!question.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Отправить</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ================= 2. Модальное окно уведомления об оплате ================= */
interface ReportPaymentModalProps {
  isOpen: boolean;
  invoiceNumber: string;
  onClose: () => void;
  onSubmitReport: (paymentOrderNumber: string, comment: string) => void;
}

export function ReportPaymentModal({
  isOpen,
  invoiceNumber,
  onClose,
  onSubmitReport,
}: ReportPaymentModalProps) {
  const [orderNum, setOrderNum] = useState('418');
  const [comment, setComment] = useState('');
  useModalBehavior(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNum.trim()) return;
    onSubmitReport(orderNum.trim(), comment.trim());
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Уведомление об оплате счёта"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg border border-zinc-300 shadow-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#FAFAFA] border-b border-zinc-200 flex items-center justify-between">
          <span className="text-sm font-bold text-zinc-950">
            Уведомление об оплате счёта
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="text-zinc-400 hover:text-zinc-900 p-1 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <p className="text-zinc-600 leading-relaxed">
            Укажите номер платёжного поручения по счёту{' '}
            <strong className="font-mono text-zinc-900">{invoiceNumber}</strong>, чтобы отдел снабжения зафиксировал складской резерв до поступления банковской выписки.
          </p>

          <div>
            <label className="block font-semibold text-zinc-800 mb-1">
              Номер платёжного поручения *
            </label>
            <input
              type="text"
              required
              value={orderNum}
              onChange={(e) => setOrderNum(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 focus:outline-none focus:border-zinc-900 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-zinc-800 mb-1">
              Примечание (необязательно)
            </label>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Например: оплатили 9 позиций по предварительному счёту"
              className="w-full px-3 py-2 text-xs rounded-md border border-zinc-300 focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md text-xs font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 cursor-pointer"
            >
              Зарегистрировать платёж
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ================= 3. Диалог с инженером комплектации ================= */
interface ManagerChatModalProps {
  isOpen: boolean;
  orderNumber: string;
  managerName: string;
  messages: BuyerMessage[];
  onClose: () => void;
  onSendMessage: (text: string) => void;
}

export function ManagerChatModal({
  isOpen,
  orderNumber,
  managerName,
  messages,
  onClose,
  onSendMessage,
}: ManagerChatModalProps) {
  const [text, setText] = useState('');
  useModalBehavior(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
    setText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Переписка по заявке №${orderNumber}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg border border-zinc-300 shadow-2xl max-w-lg w-full flex flex-col max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#FAFAFA] border-b border-zinc-200 flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-zinc-950">
              Переписка по заявке №{orderNumber}
            </div>
            <div className="text-xs text-zinc-500">Инженер комплектации: {managerName}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="text-zinc-400 hover:text-zinc-900 p-1 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 flex-1 bg-[#F6F6F4]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-md p-3 text-xs space-y-1 max-w-[88%] ${
                msg.author === 'buyer'
                  ? 'ml-auto bg-zinc-900 text-white'
                  : 'mr-auto bg-white border border-zinc-200 text-zinc-800'
              }`}
            >
              <div className="flex items-center justify-between gap-3 opacity-70 text-[10px] font-mono">
                <span>{msg.author === 'buyer' ? 'Покупатель' : managerName}</span>
                <span>{msg.createdAt}</span>
              </div>
              {msg.itemRef && (
                <div
                  className={`inline-block text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    msg.author === 'buyer'
                      ? 'bg-zinc-800 text-zinc-200'
                      : 'bg-zinc-100 text-zinc-700'
                  }`}
                >
                  Строка #{String(msg.itemRef).padStart(2, '0')}
                </div>
              )}
              <p className="leading-relaxed">{msg.text}</p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-3.5 bg-white border-t border-zinc-200 flex gap-2"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Сообщение по заменам, срокам поставки или документам..."
            className="flex-1 px-3 py-2 text-xs rounded-md border border-zinc-300 focus:outline-none focus:border-zinc-900"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Отправить</span>
          </button>
        </form>
      </div>
    </div>
  );
}

/* ================= 4. Встроенный предпросмотр PDF-счёта ================= */
interface PdfPreviewModalProps {
  isOpen: boolean;
  invoiceNumber: string;
  filename: string;
  pdfUrl: string;
  onClose: () => void;
  onDownload: () => void;
}

export function PdfPreviewModal({
  isOpen,
  invoiceNumber,
  filename,
  pdfUrl,
  onClose,
  onDownload,
}: PdfPreviewModalProps) {
  useModalBehavior(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Предпросмотр счёта ${invoiceNumber}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg border border-zinc-300 shadow-2xl max-w-4xl w-full h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 bg-[#FAFAFA] border-b border-zinc-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-zinc-950">
              Предпросмотр счёта {invoiceNumber}
            </span>
            <span className="font-mono text-xs text-zinc-500">({filename})</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-zinc-700 bg-white hover:bg-zinc-100 border border-zinc-300 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">В новой вкладке</span>
            </a>
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 transition cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Скачать PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-zinc-400 hover:text-zinc-900 p-1 rounded cursor-pointer"
              aria-label="Закрыть предпросмотр"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-zinc-200">
          <iframe
            src={pdfUrl}
            title={`Счёт ${invoiceNumber}`}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
