import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  DEFAULT_STAGE,
  SCENARIOS,
  isValidStageId,
} from './data/scenarios';
import type {
  BuyerMessage,
  OrderItem,
  OrderStageId,
  PartialStrategyId,
  PaymentReport,
  PaymentStatusId,
} from './types';
import {
  calculateOrderMetrics,
  downloadFileByUrl,
  formatRubles,
  resolvePublicAssetUrl,
} from './utils/format';
import {
  syncMessageToApi,
  syncPaymentReportToApi,
  tryFetchOrderRuntimeState,
} from './services/orderApi';
import { DemoStateBar } from './components/DemoStateBar';
import { OrderHeader } from './components/OrderHeader';
import { StatusTimeline } from './components/StatusTimeline';
import { PositionsSection } from './components/PositionsSection';
import { SummaryAndInvoiceCard } from './components/SummaryAndInvoiceCard';
import { RequisitesSection } from './components/RequisitesSection';
import {
  ItemDetailModal,
  ManagerChatModal,
  PdfPreviewModal,
  ReportPaymentModal,
} from './components/Modals';

const STORAGE_MESSAGES_KEY = 'plazma_buyer_cabinet_messages_v2';
const STORAGE_PAYMENT_KEY = 'plazma_buyer_cabinet_payment_v2';
const STORAGE_STRATEGY_KEY = 'plazma_buyer_cabinet_strategy_v2';

const INITIAL_MESSAGES: BuyerMessage[] = [
  {
    id: 'welcome-1',
    createdAt: '14.04.2026, 14:15',
    author: 'system',
    itemRef: 10,
    text: 'По вашей заявке №853933 сопоставлены 9 из 10 позиций и выпущен предварительный счёт DEMO-853933 на 131 786,00 ₽. По строке #10 (Тройник DN160/110 45°, 4 шт.) ожидаем подтверждение срока и цены с завода. Если допустима замена производителя — напишите в этом окне.',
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
  const [apiMode, setApiMode] = useState<'api' | 'local'>('local');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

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

  const [partialStrategy, setPartialStrategy] =
    useState<PartialStrategyId | null>(() => {
      try {
        const saved = localStorage.getItem(STORAGE_STRATEGY_KEY);
        return saved ? (saved as PartialStrategyId) : null;
      } catch {
        return null;
      }
    });

  useEffect(() => {
    let mounted = true;
    tryFetchOrderRuntimeState('853933').then((res) => {
      if (!mounted || !res.apiAvailable) return;
      setApiMode('api');
      if (res.messages && res.messages.length > 0) {
        setMessages(res.messages);
      }
      if (res.paymentReport !== undefined) {
        setPaymentReport(res.paymentReport);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('state', stage);
    window.history.replaceState({}, '', url.toString());
  }, [stage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages));
    } catch {
      // ignore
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
      // ignore
    }
  }, [paymentReport]);

  useEffect(() => {
    try {
      if (partialStrategy) {
        localStorage.setItem(STORAGE_STRATEGY_KEY, partialStrategy);
      } else {
        localStorage.removeItem(STORAGE_STRATEGY_KEY);
      }
    } catch {
      // ignore
    }
  }, [partialStrategy]);

  const showToast = (msg: string) => setToastMessage(msg);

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

  const effectivePaymentStatus: PaymentStatusId =
    scenario.paymentStatus === 'unpaid' && paymentReport !== null
      ? 'checking'
      : scenario.paymentStatus;

  const pdfUrl = resolvePublicAssetUrl(scenario.invoice.url);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      showToast(`Скопировано: ${text}`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      showToast(`Значение: ${text}`);
    }
  };

  const handleDownloadInvoice = async () => {
    if (!scenario.invoice.available) return;
    await downloadFileByUrl(pdfUrl, scenario.invoice.filename);
    showToast(`Загружен файл счёта ${scenario.invoice.filename}`);
  };

  const handleShareWithAccounting = async () => {
    const shareSummary = [
      `Заявка №${scenario.number} (${scenario.payer.name}, ИНН ${scenario.payer.inn})`,
      scenario.invoice.available
        ? `Счёт: ${scenario.invoice.number} на сумму ${formatRubles(
            metrics.matchedTotalKopecks,
            true
          )} (${metrics.matchedCount} из ${metrics.totalCount} поз., без НДС)`
        : 'Статус: на расчёте у поставщика',
      `Ссылка на карточку заявки и PDF-счёт: ${window.location.href}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(shareSummary);
      showToast('Сводка по счёту и ссылка скопированы для отправки в бухгалтерию');
    } catch {
      showToast('Ссылка готова в адресной строке браузера');
    }
  };

  const handlePrintSpec = () => {
    window.print();
  };

  const handleSelectPartialStrategy = (strategy: PartialStrategyId) => {
    setPartialStrategy(strategy);
    showToast('Выбор порядка комплектации сохранён и передан инженеру');
  };

  const handleReportPayment = (paymentOrderNumber: string, comment: string) => {
    const now = new Date().toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const nextReport: PaymentReport = {
      reportedAt: `сегодня, ${now}`,
      paymentOrderNumber,
      comment,
    };
    setPaymentReport(nextReport);
    if (apiMode === 'api') {
      void syncPaymentReportToApi(scenario.number, nextReport);
    }
    showToast(`Платёжное поручение №${paymentOrderNumber} зарегистрировано`);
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
      text: `Принято в работу по заявке №${scenario.number}. Инженер комплектации (${scenario.supplier.managerName}) обновит статус после сверки с поставщиком.`,
    };
    const updated = [...messages, buyerMsg, autoReply];
    setMessages(updated);
    if (apiMode === 'api') {
      void syncMessageToApi(scenario.number, updated);
    }
    showToast('Комментарий передан инженеру комплектации');
  };

  const handleResetDemo = () => {
    setStage(DEFAULT_STAGE);
    setPaymentReport(null);
    setPartialStrategy(null);
    setMessages(INITIAL_MESSAGES);
    if (apiMode === 'api') {
      void syncPaymentReportToApi(scenario.number, null);
      void syncMessageToApi(scenario.number, INITIAL_MESSAGES);
    }
    showToast('Состояние заявки сброшено к исходным учебным данным');
  };

  const hasCustomInteractions =
    paymentReport !== null ||
    partialStrategy !== null ||
    messages.length !== INITIAL_MESSAGES.length ||
    stage !== DEFAULT_STAGE;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F4] text-zinc-900">
      {/* Компактная стендовая панель переключения сценариев */}
      <DemoStateBar
        currentStage={stage}
        onSelectStage={setStage}
        onResetDemo={handleResetDemo}
        hasCustomInteractions={hasCustomInteractions}
        apiMode={apiMode}
      />

      {/* Корпоративная шапка портала + Паспорт заявки (Above the fold) */}
      <OrderHeader
        scenario={scenario}
        metrics={metrics}
        effectivePaymentStatus={effectivePaymentStatus}
        copiedField={copiedField}
        onCopy={handleCopy}
        onDownloadInvoice={handleDownloadInvoice}
        onOpenPdfPreview={() => setIsPdfPreviewOpen(true)}
        onShareWithAccounting={handleShareWithAccounting}
        onPrintSpec={handlePrintSpec}
        onOpenChat={() => setIsChatModalOpen(true)}
        messagesCount={messages.length}
      />

      {/* Рабочая область документа заявки */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5 print-full-width">
        {/* 1. Маршрут обработки, требуемое действие, выбор стратегии 9/10 и лог ERP */}
        <StatusTimeline
          scenario={scenario}
          paymentReport={paymentReport}
          partialStrategy={partialStrategy}
          onSelectPartialStrategy={handleSelectPartialStrategy}
        />

        {/* 2. Ведомость позиций (слева) + Финансовая сводка и счёт (справа sticky) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-8">
            <PositionsSection
              orderNumber={scenario.number}
              items={scenario.items}
              metrics={metrics}
              onSelectItem={setSelectedItem}
              onNotify={showToast}
            />
          </div>

          <div className="xl:col-span-4 xl:sticky xl:top-5">
            <SummaryAndInvoiceCard
              scenario={scenario}
              metrics={metrics}
              effectivePaymentStatus={effectivePaymentStatus}
              paymentReport={paymentReport}
              onDownloadInvoice={handleDownloadInvoice}
              onOpenPdfPreview={() => setIsPdfPreviewOpen(true)}
              onShareWithAccounting={handleShareWithAccounting}
              onOpenReportPayment={() => setIsPaymentModalOpen(true)}
              onNotify={showToast}
            />
          </div>
        </div>

        {/* 3. Реквизиты покупателя/плательщика и ответственного подразделения */}
        <RequisitesSection
          payer={scenario.payer}
          supplier={scenario.supplier}
          copiedField={copiedField}
          onCopy={handleCopy}
          onOpenChat={() => setIsChatModalOpen(true)}
        />
      </main>

      {/* Строгий подвал документа */}
      <footer className="border-t border-zinc-200 bg-white mt-6 no-print">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span className="font-mono">
            ИНЖСНАБ.B2B · Заявка №{scenario.number} · Контрагент: {scenario.payer.name} (ИНН {scenario.payer.inn})
          </span>
          <span>
            Учебный стенд · Все реквизиты и счёт {scenario.invoice.number} вымышленные и не предназначены для оплаты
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

      <PdfPreviewModal
        isOpen={isPdfPreviewOpen}
        invoiceNumber={scenario.invoice.number}
        filename={scenario.invoice.filename}
        pdfUrl={pdfUrl}
        onClose={() => setIsPdfPreviewOpen(false)}
        onDownload={handleDownloadInvoice}
      />

      {/* Строгое системное уведомление */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-4 right-4 z-50 max-w-sm bg-zinc-950 text-zinc-100 px-3.5 py-2.5 rounded-md shadow-xl border border-zinc-800 flex items-center gap-2 text-xs font-medium"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
