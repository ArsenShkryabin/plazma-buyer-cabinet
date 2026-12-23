import { useState } from 'react';
import { SlidersHorizontal, RotateCcw, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { SCENARIOS, ORDER_STAGES } from '../data/scenarios';
import type { OrderStageId } from '../types';

interface DemoStateBarProps {
  currentStage: OrderStageId;
  onSelectStage: (stage: OrderStageId) => void;
  onResetDemo: () => void;
  hasCustomInteractions: boolean;
}

export function DemoStateBar({
  currentStage,
  onSelectStage,
  onResetDemo,
  hasCustomInteractions,
}: DemoStateBarProps) {
  const [expanded, setExpanded] = useState(true);
  const currentScenario = SCENARIOS[currentStage];

  return (
    <div className="bg-slate-900 text-slate-100 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 font-medium border border-blue-400/30">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Демо-режим состояний
            </span>
            <span className="text-slate-300 hidden md:inline">
              Переключайте этапы, чтобы проверить поведение интерфейса и статусов:
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasCustomInteractions && (
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
                title="Сбросить пользовательские действия и вернуться к исходным учебным данным"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Сбросить демо
              </button>
            )}
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
            >
              {expanded ? (
                <>
                  Свернуть <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Этапы ({ORDER_STAGES.findIndex((s) => s.id === currentStage) + 1}/5){' '}
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="mt-2.5 pb-1 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {ORDER_STAGES.map((st) => {
                const scenario = SCENARIOS[st.id];
                const isActive = st.id === currentStage;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStage(st.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                        : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/80'
                    }`}
                  >
                    <span>{scenario.demoLabel}</span>
                    {scenario.isDefaultTrainingData && (
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-400">
              <span className="text-slate-200 font-medium">Текущий сценарий:</span>{' '}
              {currentScenario.demoHint} Прямая ссылка синхронизируется через{' '}
              <code className="font-mono text-blue-300 bg-slate-800 px-1.5 py-0.5 rounded">
                ?state={currentStage}
              </code>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
