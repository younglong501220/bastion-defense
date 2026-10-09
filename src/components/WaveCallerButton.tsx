import React from 'react';
import { Swords } from 'lucide-react';

interface WaveCallerButtonProps {
  currentWave: number;
  maxWaves: number;
  waveInProgress: boolean;
  onCallWave: () => void;
}

export const WaveCallerButton: React.FC<WaveCallerButtonProps> = ({
  currentWave,
  maxWaves,
  waveInProgress,
  onCallWave,
}) => {
  const isAllWavesDone = currentWave >= maxWaves;

  return (
    <div className="absolute bottom-4 right-4 z-20 pointer-events-auto select-none">
      <button
        onClick={onCallWave}
        disabled={isAllWavesDone}
        className={`px-5 py-3 rounded-lg border-2 font-bold text-sm tracking-wide shadow-xl flex items-center gap-2 transition-all active:scale-95 ${
          isAllWavesDone
            ? 'bg-stone-800/90 border-stone-700 text-stone-400 cursor-not-allowed opacity-80'
            : waveInProgress
            ? 'bg-gradient-to-r from-amber-700 to-amber-900 border-amber-400 text-amber-200 hover:brightness-110 animate-pulse cursor-pointer'
            : 'bg-gradient-to-r from-red-700 via-rose-700 to-amber-800 border-red-400 text-white hover:brightness-110 shadow-red-900/50 cursor-pointer'
        }`}
        title={
          isAllWavesDone
            ? '所有波次已全數出動，正在進行最後決戰！'
            : waveInProgress
            ? '提早呼叫下一波 (可獲得 +25 額外金幣獎勵！)'
            : '吹響號角發起進攻！'
        }
      >
        <Swords className="w-5 h-5 text-amber-300" />
        <div className="flex flex-col items-start leading-tight">
          <span>
            {isAllWavesDone
              ? '決戰進行中 ⚔️'
              : waveInProgress
              ? '提前出兵 ⚔️ (+金幣)'
              : '發起進攻 ⚔️'}
          </span>
          <span className="text-[10px] text-amber-300 font-mono">
            {isAllWavesDone ? '全軍迎敵！' : `第 ${currentWave + 1} / ${maxWaves} 波`}
          </span>
        </div>
      </button>
    </div>
  );
};
