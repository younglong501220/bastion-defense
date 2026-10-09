import React from 'react';
import { Shield, Sparkles, Swords, X, CheckCircle, ChevronRight, HelpCircle } from 'lucide-react';

export interface TutorialOverlayProps {
  step: number; // 1: Build tower, 2: Summon militia, 3: Start wave, 4: Finished dialog, 0: Closed
  onClose: () => void;
  onSkip: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  step,
  onClose,
  onSkip,
}) => {
  if (step === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-25 select-none overflow-hidden">
      {/* Step 1: Build Tower Highlight on Plot 1 (130, 220) */}
      {step === 1 && (
        <>
          {/* Pulsing Target Circle on First Plot */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none"
            style={{ left: `${(130 / 960) * 100}%`, top: `${(220 / 600) * 100}%` }}
          >
            <div className="w-16 h-16 rounded-full border-4 border-amber-400 animate-ping opacity-75" />
            <div className="absolute w-12 h-12 rounded-full border-2 border-amber-300 bg-amber-400/20 shadow-lg shadow-amber-500/50 flex items-center justify-center">
              <span className="text-xl animate-bounce">👇</span>
            </div>
          </div>

          {/* Tutorial Banner Card */}
          <div
            className="absolute pointer-events-auto bg-stone-900/95 border-2 border-amber-500/90 rounded-xl shadow-2xl p-4 text-stone-200 max-w-sm backdrop-blur-xs animate-fade-in"
            style={{ left: `${(130 / 960) * 100 + 3}%`, top: `${(220 / 600) * 100 + 4}%` }}
          >
            <div className="flex items-center justify-between pb-2 border-b border-stone-800">
              <div className="flex items-center gap-2">
                <span className="text-lg">🏰</span>
                <h4 className="font-bold text-sm text-amber-300">新手引導 · 步驟 1/3</h4>
              </div>
              <button
                onClick={onSkip}
                className="text-stone-400 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-stone-800 transition-colors cursor-pointer"
              >
                跳過教學
              </button>
            </div>
            <p className="text-xs text-stone-300 mt-2.5 leading-relaxed">
              點擊左側閃爍的 <strong className="text-amber-400">金色地塊（+）</strong>
              ，興建你的第一座防禦塔！
            </p>
            <div className="mt-2 text-[11px] text-amber-200/90 bg-amber-950/40 border border-amber-800/60 rounded px-2 py-1 flex items-center gap-1.5">
              <span>💡</span>
              <span>推薦首選：<strong>箭塔</strong>（單體高射速）或<strong>兵營</strong>（士兵攔路）</span>
            </div>
          </div>
        </>
      )}

      {/* Step 2: Summon Reinforcements */}
      {step === 2 && (
        <>
          {/* Pointer near Reinforcement Spell Button */}
          <div className="absolute bottom-16 left-6 pointer-events-none flex flex-col items-center">
            <span className="text-2xl animate-bounce">👇</span>
            <div className="w-12 h-12 rounded-full border-4 border-sky-400 animate-ping opacity-60" />
          </div>

          {/* Road Placement Guide Marker */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none"
            style={{ left: `${(230 / 960) * 100}%`, top: `${(270 / 600) * 100}%` }}
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-sky-400 animate-pulse bg-sky-500/15 flex items-center justify-center">
              <span className="text-xs text-sky-200 font-bold">集結點</span>
            </div>
          </div>

          {/* Tutorial Banner Card */}
          <div className="absolute bottom-20 left-36 pointer-events-auto bg-stone-900/95 border-2 border-sky-500/90 rounded-xl shadow-2xl p-4 text-stone-200 max-w-sm backdrop-blur-xs animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-stone-800">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-sky-400" />
                <h4 className="font-bold text-sm text-sky-300">新手引導 · 步驟 2/3</h4>
              </div>
              <button
                onClick={onSkip}
                className="text-stone-400 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-stone-800 transition-colors cursor-pointer"
              >
                跳過教學
              </button>
            </div>
            <p className="text-xs text-stone-300 mt-2.5 leading-relaxed">
              太棒了！現在點擊左下角 <strong className="text-sky-300">「召喚援軍」</strong>
              （快捷鍵 <span className="font-mono bg-stone-800 px-1 rounded">1</span>），隨後點擊道路中央派遣 2 名民兵駐守阻截！
            </p>
            <div className="mt-2 text-[11px] text-sky-200/90 bg-sky-950/40 border border-sky-800/60 rounded px-2 py-1 flex items-center gap-1.5">
              <span>🛡️</span>
              <span>民兵冷卻極短，可隨時派遣至各防區救急聚怪！</span>
            </div>
          </div>
        </>
      )}

      {/* Step 3: Call Wave 1 */}
      {step === 3 && (
        <>
          {/* Pointer near Wave Button */}
          <div className="absolute bottom-16 right-16 pointer-events-none flex flex-col items-center">
            <span className="text-2xl animate-bounce">👇</span>
            <div className="w-14 h-14 rounded-full border-4 border-rose-500 animate-ping opacity-60" />
          </div>

          {/* Tutorial Banner Card */}
          <div className="absolute bottom-24 right-48 pointer-events-auto bg-stone-900/95 border-2 border-rose-500/90 rounded-xl shadow-2xl p-4 text-stone-200 max-w-sm backdrop-blur-xs animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-stone-800">
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-rose-400" />
                <h4 className="font-bold text-sm text-rose-300">新手引導 · 步驟 3/3</h4>
              </div>
              <button
                onClick={onSkip}
                className="text-stone-400 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-stone-800 transition-colors cursor-pointer"
              >
                跳過教學
              </button>
            </div>
            <p className="text-xs text-stone-300 mt-2.5 leading-relaxed">
              防禦要塞與王國民兵已就位！點擊右下角 <strong className="text-rose-400">「發起進攻 ⚔️」</strong>
              吹響戰鬥號角，迎擊第 1 波敵軍！
            </p>
            <div className="mt-2 text-[11px] text-amber-200/90 bg-amber-950/40 border border-amber-800/60 rounded px-2 py-1 flex items-center gap-1.5">
              <span>⭐</span>
              <span>你也可以隨時點擊地圖上的聖騎士英雄，指揮移動與施放聖光審判斬！</span>
            </div>
          </div>
        </>
      )}

      {/* Step 4: Tutorial Completed Dialog Modal */}
      {step === 4 && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 pointer-events-auto animate-fade-in">
          <div className="w-full max-w-md bg-stone-900 border-2 border-amber-600 rounded-xl shadow-2xl p-6 text-stone-100 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mb-3">
              <Sparkles className="w-7 h-7 text-amber-400 animate-spin" />
            </div>

            <h3 className="font-serif font-bold text-xl text-amber-300 mb-1">
              🎉 王國新兵戰略訓練完成！
            </h3>
            <p className="text-xs text-stone-400 mb-4">
              你已精通防禦塔興建、步兵肉身攔截與技能調度技巧。
            </p>

            <div className="w-full bg-stone-950/70 border border-stone-800 rounded-lg p-3 text-left text-xs space-y-2 mb-5">
              <div className="flex items-start gap-2">
                <span className="text-amber-400">🏹</span>
                <span><strong>箭塔與迫擊砲</strong>：物理傷害，剋制飛行魔物與大量雜兵。</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-400">🧙</span>
                <span><strong>魔法尖塔</strong>：奧術穿透傷害，可無視敵人物理重裝護甲。</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-rose-400">☄️</span>
                <span><strong>天譴火雨（快捷鍵: 2）</strong>：遇大群菁英或危機時降下致命轟炸！</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold text-sm tracking-wide shadow-lg shadow-amber-900/40 transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>榮耀歸於王國，開始作戰！</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
