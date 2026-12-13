import React from 'react';
import { Volume2, VolumeX, FastForward, Play, Pause, Map, BookOpen, RotateCcw, ScrollText, HelpCircle } from 'lucide-react';
import { sound } from '../game/sound';

interface TopBarProps {
  lives: number;
  gold: number;
  wave: number;
  maxWaves: number;
  stageName: string;
  gameSpeed: number;
  isPaused: boolean;
  isBattleLogOpen: boolean;
  onToggleBattleLog: () => void;
  onToggleSpeed: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenStageSelect: () => void;
  onOpenEncyclopedia: () => void;
  onOpenTutorial?: () => void;
  forceUpdate: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lives,
  gold,
  wave,
  maxWaves,
  stageName,
  gameSpeed,
  isPaused,
  isBattleLogOpen,
  onToggleBattleLog,
  onToggleSpeed,
  onTogglePause,
  onRestart,
  onOpenStageSelect,
  onOpenEncyclopedia,
  onOpenTutorial,
  forceUpdate,
}) => {
  const isMuted = sound.getMuted();

  const handleToggleSound = () => {
    sound.toggleMute();
    forceUpdate();
  };

  return (
    <header data-lf="keep" className="w-full max-w-[960px] bg-stone-900/95 border-b-2 border-amber-800/80 px-4 py-2 flex flex-wrap items-center justify-between shadow-xl text-stone-200 select-none">
      {/* Stage & Kingdom Emblem */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 font-bold tracking-wide text-amber-400">
          <span className="text-xl">🛡️</span>
          <span className="font-serif text-base hidden sm:inline">{stageName}</span>
        </div>
        <button
          onClick={onOpenStageSelect}
          className="text-xs bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 px-2.5 py-1 rounded transition-colors flex items-center gap-1"
          title="切換戰役關卡"
        >
          <Map className="w-3.5 h-3.5 text-amber-400" />
          <span>更換關卡</span>
        </button>
      </div>

      {/* Vital Stats (Hearts, Gold, Wave) */}
      <div className="flex items-center gap-4 text-sm font-semibold">
        {/* Lives */}
        <div className="flex items-center gap-1.5 bg-stone-950/70 border border-rose-900/80 px-3 py-1 rounded-md text-rose-400">
          <span className="text-base">❤️</span>
          <span className="font-mono text-base font-bold">{lives}</span>
        </div>

        {/* Gold */}
        <div className="flex items-center gap-1.5 bg-stone-950/70 border border-amber-700/80 px-3 py-1 rounded-md text-amber-300">
          <span className="text-base">🪙</span>
          <span className="font-mono text-base font-bold">{gold}</span>
        </div>

        {/* Wave */}
        <div className="flex items-center gap-1.5 bg-stone-950/70 border border-sky-800/80 px-3 py-1 rounded-md text-sky-300">
          <span className="text-base">🌊</span>
          <span>波次</span>
          <span className="font-mono font-bold text-white">
            {wave} <span className="text-stone-400">/ {maxWaves}</span>
          </span>
        </div>
      </div>

      {/* Controls (Speed, Pause, Sound, Restart, Encyclopedia) */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onToggleSpeed}
          className={`px-2.5 py-1 text-xs font-bold rounded border transition-colors flex items-center gap-1 ${
            gameSpeed === 2
              ? 'bg-amber-600 text-stone-950 border-amber-400 shadow-sm'
              : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
          }`}
          title="遊戲加速 (1x / 2x)"
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>{gameSpeed}x</span>
        </button>

        <button
          onClick={onTogglePause}
          className="p-1.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition-colors"
          title={isPaused ? '繼續遊戲 (Space)' : '暫停遊戲 (Space)'}
        >
          {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
        </button>

        <button
          onClick={handleToggleSound}
          className="p-1.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition-colors"
          title={isMuted ? '開啟音效' : '靜音'}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-stone-500" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
        </button>

        <button
          onClick={onRestart}
          className="p-1.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition-colors"
          title="重新挑戰本關"
        >
          <RotateCcw className="w-4 h-4 text-stone-400" />
        </button>

        <button
          onClick={onToggleBattleLog}
          className={`text-xs px-2.5 py-1 rounded transition-colors flex items-center gap-1 border ${
            isBattleLogOpen
              ? 'bg-amber-600 text-stone-950 font-bold border-amber-400 shadow-xs'
              : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700'
          }`}
          title="切換戰鬥日誌與傷害面板 (快捷鍵: L)"
        >
          <ScrollText className="w-3.5 h-3.5 text-amber-300" />
          <span className="hidden md:inline">日誌</span>
        </button>

        <button
          onClick={onOpenEncyclopedia}
          className="text-xs bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-700/80 px-2.5 py-1 rounded transition-colors flex items-center gap-1"
          title="王國兵書與怪物百科"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">百科</span>
        </button>

        {onOpenTutorial && (
          <button
            onClick={onOpenTutorial}
            className="text-xs bg-stone-800 hover:bg-amber-950 text-amber-300 border border-amber-600/60 px-2.5 py-1 rounded transition-colors flex items-center gap-1"
            title="查看新手互動引導教學"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">教學</span>
          </button>
        )}
      </div>
    </header>
  );
};
