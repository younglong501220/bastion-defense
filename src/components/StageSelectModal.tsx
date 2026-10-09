import React from 'react';
import { X, MapPin, Swords, Shield, Skull } from 'lucide-react';
import { STAGES } from '../game/maps';

interface StageSelectModalProps {
  currentStageIndex: number;
  onSelectStage: (index: number) => void;
  onClose: () => void;
}

export const StageSelectModal: React.FC<StageSelectModalProps> = ({
  currentStageIndex,
  onSelectStage,
  onClose,
}) => {
  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-40 p-4 pointer-events-auto select-none">
      <div className="w-full max-w-xl bg-stone-900 border-2 border-amber-700 rounded-xl shadow-2xl p-5 text-stone-200">
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">🗺️</span>
            <h3 className="font-serif font-bold text-lg text-amber-300">王國戰役地圖 (Kingdom Campaigns)</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-white rounded-md hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-stone-400 my-3">
          選擇欲出征捍衛的王國防線要塞：
        </p>

        <div className="space-y-3">
          {STAGES.map((stg, idx) => {
            const isCurrent = idx === currentStageIndex;
            return (
              <button
                key={stg.id}
                onClick={() => {
                  onSelectStage(idx);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-start justify-between cursor-pointer ${
                  isCurrent
                    ? 'bg-amber-950/50 border-amber-500 shadow-md ring-1 ring-amber-400'
                    : 'bg-stone-950/60 border-stone-800 hover:border-amber-700/80 hover:bg-stone-800/60'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <MapPin className={`w-4 h-4 ${isCurrent ? 'text-amber-400' : 'text-stone-500'}`} />
                    <h4 className="font-bold text-sm text-stone-100">{stg.name}</h4>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${
                        stg.difficulty === '簡單'
                          ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                          : stg.difficulty === '普通'
                          ? 'bg-sky-950/80 border-sky-700 text-sky-300'
                          : 'bg-rose-950/80 border-rose-700 text-rose-300'
                      }`}
                    >
                      {stg.difficulty}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-300/80">{stg.subtitle}</p>
                  <p className="text-[11px] text-stone-400 max-w-md leading-relaxed">
                    {stg.description}
                  </p>
                  <div className="text-[10px] text-stone-500 pt-1 flex items-center gap-3">
                    <span>起始金幣: {stg.initialGold} 🪙</span>
                    <span>波次: {stg.waves.length} 波</span>
                    <span>防禦地塊: {stg.plots.length} 處</span>
                  </div>
                </div>

                <div className="pl-3">
                  {isCurrent ? (
                    <span className="text-xs font-bold text-amber-400 bg-amber-900/60 px-2.5 py-1 rounded border border-amber-600">
                      當前戰區
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-stone-400 group-hover:text-amber-300 bg-stone-900 px-2.5 py-1 rounded border border-stone-700">
                      出征
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
