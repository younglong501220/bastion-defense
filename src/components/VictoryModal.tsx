import React from 'react';
import { Trophy, RotateCcw, ArrowRight, Star } from 'lucide-react';

interface VictoryModalProps {
  lives: number;
  initialLives: number;
  hasNextStage: boolean;
  onNextStage: () => void;
  onRestart: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  lives,
  initialLives,
  hasNextStage,
  onNextStage,
  onRestart,
}) => {
  const stars = lives >= 18 ? 3 : lives >= 10 ? 2 : 1;
  const ratingText =
    stars === 3 ? '完美大捷！王國固若金湯！' : stars === 2 ? '險勝告捷！成功瓦解敵軍主力！' : '慘烈守成！王國逃過一劫！';

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 pointer-events-auto select-none">
      <div className="w-full max-w-md bg-stone-900 border-2 border-amber-500 rounded-2xl shadow-2xl p-6 text-center text-stone-200">
        <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-3xl shadow-lg mb-3">
          👑
        </div>

        <h2 className="font-serif font-black text-2xl text-amber-300 tracking-wide">
          城堡防衛勝利！
        </h2>
        <p className="text-sm text-stone-300 mt-1">{ratingText}</p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-3 my-4">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`w-9 h-9 transition-transform duration-300 ${
                s <= stars
                  ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)] scale-110'
                  : 'text-stone-700 fill-stone-800'
              }`}
            />
          ))}
        </div>

        {/* Stats summary */}
        <div className="bg-stone-950/70 border border-stone-800 rounded-lg p-3 my-4 text-xs space-y-1.5 text-stone-300">
          <div className="flex justify-between">
            <span className="text-stone-400">殘餘守軍生命：</span>
            <span className="font-bold text-rose-400">
              ❤️ {lives} / {initialLives}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">戰術評價：</span>
            <span className="font-bold text-amber-300">{stars} 星上將</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-5">
          <button
            onClick={onRestart}
            className="flex-1 py-2.5 px-4 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 font-bold text-xs text-stone-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重新挑戰</span>
          </button>

          {hasNextStage && (
            <button
              onClick={onNextStage}
              className="flex-1 py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 border border-amber-400 font-bold text-xs text-stone-950 flex items-center justify-center gap-1.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <span>進軍下一關</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
