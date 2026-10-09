import React, { useState } from 'react';
import { ScrollText, ChevronDown, ChevronUp, ShieldAlert, Swords, Zap, BarChart3, X } from 'lucide-react';
import { CombatLogEntry, DamageStatsMap, DamageSource } from '../game/types';

interface BattleLogPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  damageStats: DamageStatsMap;
  combatLogs: CombatLogEntry[];
  currentWave: number;
  maxWaves: number;
  currentWaveEnemiesList: {
    type: string;
    name: string;
    count: number;
    desc: string;
    isFlying?: boolean;
  }[];
  activeEnemiesCount: number;
}

export const BattleLogPanel: React.FC<BattleLogPanelProps> = ({
  isOpen,
  onToggle,
  damageStats,
  combatLogs,
  currentWave,
  maxWaves,
  currentWaveEnemiesList,
  activeEnemiesCount,
}) => {
  const [activeTab, setActiveTab] = useState<'wave' | 'dps' | 'logs'>('wave');

  // Compute total damage across all sources
  const totalDamageAll = Object.values(damageStats).reduce((acc, curr) => acc + curr.totalDamage, 0);
  const totalKillsAll = Object.values(damageStats).reduce((acc, curr) => acc + curr.killCount, 0);

  const damageSourceConfigs: {
    key: DamageSource;
    name: string;
    icon: string;
    color: string;
    barColor: string;
  }[] = [
    { key: 'ARCHER', name: '箭塔體系', icon: '🏹', color: 'text-emerald-400', barColor: 'bg-emerald-500' },
    { key: 'MAGE', name: '魔法尖塔', icon: '🧙', color: 'text-purple-400', barColor: 'bg-purple-500' },
    { key: 'BARRACKS', name: '兵營步兵', icon: '🛡️', color: 'text-blue-400', barColor: 'bg-blue-500' },
    { key: 'BOMB', name: '迫擊砲兵', icon: '💣', color: 'text-rose-400', barColor: 'bg-rose-500' },
    { key: 'HERO', name: '聖騎士英雄', icon: '⭐', color: 'text-amber-400', barColor: 'bg-amber-500' },
    { key: 'SPELLS', name: '天譴火雨', icon: '☄️', color: 'text-orange-400', barColor: 'bg-orange-500' },
  ];

  if (!isOpen) return null;

  return (
    <div
      onClick={onToggle}
      className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-30 pointer-events-auto p-4 select-none animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-stone-900 border-2 border-amber-700/90 rounded-xl shadow-2xl text-stone-200 select-none overflow-hidden flex flex-col max-h-[520px]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-stone-950/90 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-amber-400" />
            <h4 className="font-bold text-sm text-amber-300">戰鬥日誌與全軍傷害統計</h4>
            <span className="text-xs text-stone-400 font-mono">
              第 {currentWave} / {maxWaves} 波
            </span>
          </div>
          <button
            onClick={onToggle}
            className="p-1 rounded text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            title="關閉面板 (L / ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

      {/* Tabs */}
      <div className="flex items-center bg-stone-950/40 border-b border-stone-800 p-1 text-xs font-semibold gap-1">
        <button
          onClick={() => setActiveTab('wave')}
          className={`flex-1 py-1 rounded transition-colors text-center cursor-pointer ${
            activeTab === 'wave'
              ? 'bg-amber-600 text-stone-950 font-bold shadow-xs'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          波次敵軍 ({currentWaveEnemiesList.length})
        </button>
        <button
          onClick={() => setActiveTab('dps')}
          className={`flex-1 py-1 rounded transition-colors text-center cursor-pointer ${
            activeTab === 'dps'
              ? 'bg-amber-600 text-stone-950 font-bold shadow-xs'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          傷害統計 (DPS)
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`flex-1 py-1 rounded transition-colors text-center cursor-pointer ${
            activeTab === 'logs'
              ? 'bg-amber-600 text-stone-950 font-bold shadow-xs'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          戰況事件 ({combatLogs.length})
        </button>
      </div>

      {/* Body Area */}
      <div className="p-3 overflow-y-auto max-h-[360px] text-xs space-y-3">
        {/* TAB 1: Current Wave Enemies */}
        {activeTab === 'wave' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] pb-1 border-b border-stone-800 text-stone-400">
              <span>戰場殘餘敵軍：<b className="text-rose-400 font-mono text-xs">{activeEnemiesCount}</b> 名</span>
              <span>難度遞增：<b className="text-amber-300 font-mono">+{Math.max(0, (currentWave - 1) * 9)}% HP</b></span>
            </div>

            {currentWaveEnemiesList.length === 0 ? (
              <div className="text-center py-6 text-stone-500 text-xs">
                尚未出兵，請點擊「發起進攻 ⚔️」開戰！
              </div>
            ) : (
              currentWaveEnemiesList.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-stone-950/60 border border-stone-800/90 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold text-stone-100">
                      <span>{item.isFlying ? '🦅' : '👾'}</span>
                      <span>{item.name}</span>
                      {item.isFlying && (
                        <span className="text-[10px] bg-purple-950 border border-purple-700 text-purple-300 px-1 rounded">
                          飛行防空
                        </span>
                      )}
                    </div>
                    <span className="font-mono font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-700/80">
                      x {item.count}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-400 leading-snug">
                    {item.desc}
                  </p>
                </div>
              ))
            )}

            <div className="p-2 rounded bg-amber-950/30 border border-amber-800/40 text-[11px] text-stone-300">
              <span className="font-bold text-amber-400">💡 精英敵人提示：</span>
              <p className="mt-0.5 text-stone-400 leading-snug">
                隨波次推進，怪物有機率晉升為【鐵壁】（高防）、【極速】（跑酷）、【狂暴】（高攻）或【泰坦】（巨額生命），擊殺可獲豐厚額外賞金！
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: Damage Meter */}
        {activeTab === 'dps' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] pb-1 border-b border-stone-800 text-stone-400">
              <span>全軍總輸出：<b className="text-amber-300 font-mono">{totalDamageAll.toLocaleString()}</b></span>
              <span>總擊殺：<b className="text-emerald-400 font-mono">{totalKillsAll}</b> 名</span>
            </div>

            <div className="space-y-2.5">
              {damageSourceConfigs.map((src) => {
                const record = damageStats[src.key] || { totalDamage: 0, killCount: 0 };
                const pct = totalDamageAll > 0 ? (record.totalDamage / totalDamageAll) * 100 : 0;

                return (
                  <div key={src.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span>{src.icon}</span>
                        <span className={src.color}>{src.name}</span>
                      </div>
                      <div className="font-mono text-stone-300 text-[11px] space-x-2">
                        <span>{record.totalDamage.toLocaleString()} 傷 ({pct.toFixed(1)}%)</span>
                        <span className="text-stone-500">·</span>
                        <span className="text-emerald-400">{record.killCount} 殺</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden border border-stone-800">
                      <div
                        className={`h-full ${src.barColor} transition-all duration-300`}
                        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Event Logs */}
        {activeTab === 'logs' && (
          <div className="space-y-1.5 font-mono text-[11px]">
            {combatLogs.length === 0 ? (
              <div className="text-center py-6 text-stone-500 text-xs">
                暫無戰況事件記錄
              </div>
            ) : (
              combatLogs.map((log) => (
                <div
                  key={log.id}
                  className={`p-1.5 rounded border leading-snug flex items-start gap-1.5 ${
                    log.type === 'elite'
                      ? 'bg-amber-950/50 border-amber-600/70 text-amber-200'
                      : log.type === 'boss'
                      ? 'bg-rose-950/70 border-rose-600 text-rose-200 font-bold'
                      : log.type === 'upgrade'
                      ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200'
                      : log.type === 'wave'
                      ? 'bg-sky-950/40 border-sky-700/60 text-sky-200'
                      : 'bg-stone-950/50 border-stone-800 text-stone-300'
                  }`}
                >
                  <span className="text-stone-500 text-[10px] whitespace-nowrap">[{log.time}]</span>
                  <span className="flex-1">{log.text}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  </div>
  );
};
