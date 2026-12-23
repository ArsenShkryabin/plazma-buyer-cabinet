import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_STAGE,
  SCENARIOS,
  isValidStageId,
} from './data/scenarios';
import type {
  BuyerMessage,
  OrderItem,
  OrderStageId,
  PaymentReport,
  PaymentStatusId,
} from './types';
import {
  calculateOrderMetrics,
  downloadFileByUrl,
  resolvePublicAssetUrl,
} from './utils/format';
import { DemoStateBar } from './components/DemoStateBar';
import { OrderHeader } from './components/OrderHeader';
import { StatusTimeline } from './components/StatusTimeline';
import { PositionsSection } from './components/PositionsSection';
import { SummaryAndInvoiceCard } from './components/SummaryAndInvoiceCard';
import { RequisitesSection } from './components/RequisitesSection';
import {
  ItemDetailModal,
  ManagerChatModal,
  ReportPaymentModal,
} from './components/Modals';

const STORAGE_MESSAGES_KEY = 'plazma_buyer_cabinet_messages_v1';
const STORAGE_PAYMENT_KEY = 'plazma_buyer_cabinet_payment_v1';

const INITIAL_MESSAGES: BuyerMessage[] = [
  {
    id: 'welcome-1',
    createdAt: '14 апреля 2026, 14:15',
    author: 'system',
    itemRef: 10,
    text: 'Добрый день! Подобрали 9 из 10 позиций по вашей заявке №853933 и сформировали предварительный счёт DEMO-853933. По позиции №10 (Тройник DN160/110 45°) ожидаем подтверждение срока поставки со склада производителя.',
  },
];

function getInitialStageFromUrl(): OrderStageId {
  if (typeof window === 'undefined') return DEFAULT_STAGE;
  const params = new URLSearchParams(window.location.search);
  const stateParam = params.get('state');
  return isValidStageId(stateParam) ? stateParam : DEFAULT_STAGE;
}

export function App() {
  const [stage, setStage] = useState<OrderStageId>(getInitialStageFromUrl);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);

  const [messages, setMessages] = useState<BuyerMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MESSAGES_KEY);
      return saved ? (JSON.parse(saved) as BuyerMessage[]) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });

  const [paymentReport, setPaymentReport] = useState<PaymentReport | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PAYMENT_KEY);
      return saved ? (JSON.parse(saved) as PaymentReport) : null;
    } catch {
      return null;
    }
  });

  // Синхронизация URL ?state=...
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('state', stage);
    window.history.replaceState({}, '', url.toString());
  }, [stage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    try {
      if (paymentReport) {
        localStorage.setItem(STORAGE_PAYMENT_KEY, JSON.stringify(paymentReport));
      } else {
        localStorage.removeItem(STORAGE_PAYMENT_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [paymentReport]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const scenario = SCENARIOS[stage];
  const metrics = useMemo(
    () => calculateOrderMetrics(scenario.items),
    [scenario.items]
  );

  // Вычисляем эффективный статус оплаты (если покупатель отправил п/п на неоплаченном этапе)
  const effectivePaymentStatus: PaymentStatusId =
    scenario.paymentStatus === 'unpaid' && paymentReport !== null
      ? 'checking'
      : scenario.paymentStatus;

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      showToast(`Скопировано в буфер обмена: ${text}`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      showToast(`Значение: ${text}`);
    }
  };

  const handleDownloadInvoice = async () => {
    if (!scenario.invoice.available) return;
    const url = resolvePublicAssetUrl(scenario.invoice.url);
    await downloadFileByUrl(url, scenario.invoice.filename);
    showToast(`Скачивание счёта ${scenario.invoice.filename} началось`);
  };

  const handleReportPayment = (paymentOrderNumber: string, comment: string) => {
    const now = new Date().toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setPaymentReport({
      reportedAt: `сегодня в ${now}`,
      paymentOrderNumber,
      comment,
    });
    showToast(`Уведомление об оплате (п/п №${paymentOrderNumber}) отправлено менеджеру`);
  };

  const appendBuyerMessage = (text: string, itemRef?: number) => {
    const now = new Date().toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const buyerMsg: BuyerMessage = {
      id: `msg-${Date.now()}`,
      createdAt: `сегодня, ${now}`,
      author: 'buyer',
      itemRef,
      text,
    };
    const autoReply: BuyerMessage = {
      id: `reply-${Date.now() + 1}`,
      createdAt: `сегодня, ${now}`,
      author: 'system',
      itemRef,
      text: 'Спасибо! Ваше сообщение зафиксировано в карточке заявки №853933. Специалист ответит в ближайшее время.',
    };
    setMessages((prev) => [...prev, buyerMsg, autoReply]);
    showToast('Сообщение отправлено менеджеру заявки');
  };

  const handleResetDemo = () => {
    setStage(DEFAULT_STAGE);
    setPaymentReport(null);
    setMessages(INITIAL_MESSAGES);
    showToast('Демо-данные возвращены к исходному состоянию ТЗ');
  };

  const hasCustomInteractions =
    paymentReport !== null ||
    messages.length !== INITIAL_MESSAGES.length ||
    stage !== DEFAULT_STAGE;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Переключатель демо-состояний */}
      <DemoStateBar
        currentStage={stage}
        onSelectStage={setStage}
        onResetDemo={handleResetDemo}
        hasCustomInteractions={hasCustomInteractions}
      />

      {/* Шапка заявки */}
      <OrderHeader
        scenario={scenario}
        effectivePaymentStatus={effectivePaymentStatus}
        copiedField={copiedField}
        onCopy={handleCopy}
        onDownloadInvoice={handleDownloadInvoice}
        onOpenChat={() => setIsChatModalOpen(true)}
        messagesCount={messages.length}
      />

      {/* Основной контент кабинета */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* 1. Статус-блок и баннер действия покупателя (первый приоритет внимания) */}
        <StatusTimeline
          scenario={scenario}
          metrics={metrics}
          paymentReport={paymentReport}
        />

        {/* 2. Основная двухколоночная сетка: Позиции (слева) + Итог и Счёт (справа sticky) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-6">
            <PositionsSection
              orderNumber={scenario.number}
              items={scenario.items}
              onSelectItem={setSelectedItem}
              onNotify={showToast}
            />
          </div>

          <div className="xl:col-span-4 xl:sticky xl:top-6">
            <SummaryAndInvoiceCard
              scenario={scenario}
              metrics={metrics}
              effectivePaymentStatus={effectivePaymentStatus}
              paymentReport={paymentReport}
              onDownloadInvoice={handleDownloadInvoice}
              onOpenReportPayment={() => setIsPaymentModalOpen(true)}
            />
          </div>
        </div>

        {/* 3. Реквизиты покупателя/плательщика и контакты поставщика */}
        <RequisitesSection
          payer={scenario.payer}
          supplier={scenario.supplier}
          copiedField={copiedField}
          onCopy={handleCopy}
          onOpenChat={() => setIsChatModalOpen(true)}
        />
      </main>

      {/* Футер */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Кабинет покупателя • Заявка №{scenario.number} ({scenario.payer.name})
          </span>
          <span>
            Все реквизиты и документы учебные • Счёт {scenario.invoice.number} не предназначен для реальной оплаты
          </span>
        </div>
      </footer>

      {/* Модальные окна */}
      <ItemDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAskAboutItem={(item, q) => appendBuyerMessage(q, item.id)}
      />

      <ReportPaymentModal
        isOpen={isPaymentModalOpen}
        invoiceNumber={scenario.invoice.number}
        onClose={() => setIsPaymentModalOpen(false)}
        onSubmitReport={handleReportPayment}
      />

      <ManagerChatModal
        isOpen={isChatModalOpen}
        orderNumber={scenario.number}
        managerName={scenario.supplier.managerName}
        messages={messages}
        onClose={() => setIsChatModalOpen(false)}
        onSendMessage={(txt) => appendBuyerMessage(txt)}
      />

      {/* Toast-уведомление */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2.5 text-xs font-medium animate-fade-in"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
export default App;
