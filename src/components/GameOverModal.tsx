import React from 'react';
import { Skull, RotateCcw } from 'lucide-react';

interface GameOverModalProps {
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ onRestart }) => {
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 pointer-events-auto select-none">
      <div className="w-full max-w-sm bg-stone-900 border-2 border-rose-800 rounded-2xl shadow-2xl p-6 text-center text-stone-200">
        <div className="w-16 h-16 mx-auto rounded-full bg-rose-950/60 border-2 border-rose-600 flex items-center justify-center text-3xl shadow-lg mb-3">
          ☠️
        </div>

        <h2 className="font-serif font-black text-2xl text-rose-400 tracking-wide">
          王國防線淪陷！
        </h2>
        <p className="text-xs text-stone-400 mt-1">
          魔物衝破了王城大門，防守徹底崩潰...
        </p>

        <div className="bg-stone-950/80 border border-stone-800 rounded-lg p-3 my-4 text-xs text-stone-400 text-left space-y-1">
          <p className="font-bold text-amber-400">💡 軍師建議：</p>
          <p>• 在彎道處配合「兵營」攔截阻擋，讓迫擊砲發揮最大範圍濺射傷害。</p>
          <p>• 遇到墮落暗黑騎士等重甲敵人，務必提早部署「魔法塔」穿透防禦。</p>
          <p>• 面對黑羽石像鬼等飛行魔物，需依賴防空箭塔迅速擊墜。</p>
        </div>

        <button
          onClick={onRestart}
          className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-rose-700 to-rose-800 hover:from-rose-600 hover:to-rose-700 border border-rose-500 font-bold text-xs text-white flex items-center justify-center gap-1.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>重新組織防線 (再次挑戰)</span>
        </button>
      </div>
    </div>
  );
};
