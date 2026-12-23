import { useState } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  Truck,
  Send,
  ArrowDown,
  CreditCard,
  MessageSquareText,
} from 'lucide-react';
import type { BuyerMessage, OrderItem } from '../types';
import { formatRubles } from '../utils/format';

/* ================= 1. Модальное окно деталей позиции ================= */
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

  if (!item) return null;

  const isMatched =
    item.status === 'matched' &&
    item.unitPriceKopecks !== null &&
    item.lineTotalKopecks !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    onAskAboutItem(item, question.trim());
    setQuestion('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
              Позиция №{item.id}
            </span>
            {isMatched ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Подобрано
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md">
                <Clock className="w-3.5 h-3.5" />
                Ожидает подбора
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm">
          {/* Сопоставление наименований */}
          <div className="space-y-2">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs text-slate-500">Исходная позиция в вашей заявке:</div>
              <div className="font-medium text-slate-900 mt-0.5 break-words">
                {item.clientName}
              </div>
            </div>

            <div className="flex justify-center">
              <ArrowDown className="w-4 h-4 text-slate-400" />
            </div>

            {isMatched ? (
              <div className="rounded-xl bg-blue-50/50 border border-blue-200 p-3.5 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-blue-800">
                    Предложенный товар поставщика:
                  </span>
                  {item.supplierSku && (
                    <span className="font-mono text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                      Арт: {item.supplierSku}
                    </span>
                  )}
                </div>
                <div className="font-semibold text-slate-900 break-words">
                  {item.supplierName}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-amber-50 border border-dashed border-amber-300 p-3.5 text-xs text-amber-900 leading-relaxed">
                <strong>Предложение поставщика формируется.</strong> Специалист проверяет складские остатки и сроки поставки по данной позиции. До завершения подбора позиция не включена в итоговую сумму счёта.
              </div>
            )}
          </div>

          {/* Цифры по позиции */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-[11px] text-slate-500">Количество</div>
              <div className="font-bold text-slate-900 mt-0.5 tabular-nums">
                {item.quantity} {item.unit}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-[11px] text-slate-500">Цена за ед.</div>
              <div className="font-bold text-slate-900 mt-0.5 tabular-nums">
                {isMatched ? formatRubles(item.unitPriceKopecks!, true) : 'Уточняется'}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-[11px] text-slate-500">Сумма</div>
              <div className="font-bold text-slate-900 mt-0.5 tabular-nums">
                {isMatched ? formatRubles(item.lineTotalKopecks!, true) : '—'}
              </div>
            </div>
          </div>

          {item.shippingEta && (
            <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200/70">
              <Truck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Срок отгрузки по позиции: <strong>{item.shippingEta}</strong>
              </span>
            </div>
          )}

          {/* Быстрый вопрос менеджеру по конкретной позиции */}
          <form onSubmit={handleSubmit} className="pt-2 border-t border-slate-200 space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Комментарий или вопрос менеджеру по позиции №{item.id}:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={
                  isMatched
                    ? 'Например: подойдёт ли аналог другого производителя?'
                    : 'Например: допустима замена на сборный узел из муфты и переходника'
                }
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!question.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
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

/* ================= 2. Модальное окно «Сообщить об оплате» ================= */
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

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNum.trim()) return;
    onSubmitReport(orderNum.trim(), comment.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <CreditCard className="w-4 h-4 text-blue-600" />
            <span>Сообщить об оплате счёта</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
          <p className="text-xs text-slate-600 leading-relaxed">
            Укажите номер платёжного поручения по счёту{' '}
            <strong className="font-mono">{invoiceNumber}</strong>, чтобы менеджер сразу поставил подобранные товары в складской резерв до поступления банковской выписки.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Номер платёжного поручения *
            </label>
            <input
              type="text"
              required
              value={orderNum}
              onChange={(e) => setOrderNum(e.target.value)}
              placeholder="Например: 418"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Комментарий для бухгалтерии / менеджера (необязательно)
            </label>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Например: оплатили 9 готовых позиций, по 10-й ждём отдельный счёт"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition cursor-pointer"
            >
              Подтвердить отправку
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ================= 3. Модальное окно диалога с менеджером ================= */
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

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
    setText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full flex flex-col max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 text-blue-600" />
            <div>
              <div className="text-sm font-bold text-slate-900">
                Сообщения по заявке №{orderNumber}
              </div>
              <div className="text-xs text-slate-500">Менеджер: {managerName}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3 flex-1 bg-slate-50/60">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl p-3 text-xs space-y-1 max-w-[90%] ${
                msg.author === 'buyer'
                  ? 'ml-auto bg-blue-600 text-white'
                  : 'mr-auto bg-white border border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-3 opacity-80 text-[10px]">
                <span className="font-semibold">
                  {msg.author === 'buyer' ? 'Вы (Покупатель)' : managerName}
                </span>
                <span>{msg.createdAt}</span>
              </div>
              {msg.itemRef && (
                <div
                  className={`inline-block text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    msg.author === 'buyer'
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  По позиции №{msg.itemRef}
                </div>
              )}
              <p className="leading-relaxed">{msg.text}</p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 bg-white border-t border-slate-200 flex gap-2"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Напишите вопрос по подбору, замене или отгрузке..."
            className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Отправить</span>
          </button>
        </form>
      </div>
    </div>
  );
}
