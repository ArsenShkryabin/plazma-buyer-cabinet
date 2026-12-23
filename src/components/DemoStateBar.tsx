import { useState } from 'react';
import { RotateCcw, ChevronDown, ChevronUp, Terminal } from 'lucide-react';
import { SCENARIOS, ORDER_STAGES } from '../data/scenarios';
import type { OrderStageId } from '../types';

interface DemoStateBarProps {
  currentStage: OrderStageId;
  onSelectStage: (stage: OrderStageId) => void;
  onResetDemo: () => void;
  hasCustomInteractions: boolean;
  apiMode: 'api' | 'local';
}

export function DemoStateBar({
  currentStage,
  onSelectStage,
  onResetDemo,
  hasCustomInteractions,
  apiMode,
}: DemoStateBarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const currentScenario = SCENARIOS[currentStage];

  return (
    <div className="no-print bg-zinc-950 text-zinc-200 border-b border-zinc-800 text-xs">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400 pr-2 border-r border-zinc-800">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              Стендовые сценарии заявки
            </span>

            {!collapsed ? (
              <div className="flex flex-wrap items-center gap-1">
                {ORDER_STAGES.map((st) => {
                  const sc = SCENARIOS[st.id];
                  const active = st.id === currentStage;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSelectStage(st.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                        active
                          ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                          : 'bg-zinc-900 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 border border-zinc-800'
                      }`}
                    >
                      {sc.demoLabel}
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="font-mono text-zinc-300">
                Активен: {currentScenario.demoLabel} (?state={currentStage})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span
              className="hidden xl:inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500"
              title="Источник данных: при наличии запущенного Node API синхронизируется с /api/orders/853933, на статическом хостинге работает автономно"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiMode === 'api' ? 'bg-emerald-400' : 'bg-zinc-500'
                }`}
              />
              {apiMode === 'api' ? 'API: подключён' : 'Данные: автономный слепок'}
            </span>

            {hasCustomInteractions && (
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition cursor-pointer"
                title="Сбросить отправленные сообщения, отметку об оплате и вернуть этап 9/10"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Сброс</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 transition cursor-pointer"
            >
              {collapsed ? (
                <>
                  <span>Сценарии</span>
                  <ChevronDown className="w-3 h-3" />
                </>
              ) : (
                <>
                  <span>Скрыть</span>
                  <ChevronUp className="w-3 h-3" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
