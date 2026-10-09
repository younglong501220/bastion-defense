import React from 'react';
import { Hero } from '../game/entities';
import { SpellsState } from '../game/GameEngine';

interface SpellBarProps {
  spells: SpellsState;
  activeSpellMode: string | null;
  hero: Hero | null;
  isHeroSelected: boolean;
  onSelectSpell: (mode: 'reinforce' | 'meteor') => void;
  onTriggerHeroSkill: () => void;
  onSelectHero: () => void;
}

export const SpellBar: React.FC<SpellBarProps> = ({
  spells,
  activeSpellMode,
  hero,
  isHeroSelected,
  onSelectSpell,
  onTriggerHeroSkill,
  onSelectHero,
}) => {
  const rf = spells.reinforce;
  const mt = spells.meteor;
  const hs = spells.heroSkill;

  return (
    <div className="absolute bottom-3 left-4 flex items-center gap-3 z-20 pointer-events-auto select-none">
      {/* Spell 1: Reinforcements */}
      <div className="flex flex-col items-center">
        <button
          onClick={() => onSelectSpell('reinforce')}
          disabled={rf.timer > 0}
          className={`relative w-14 h-14 rounded-full bg-gradient-to-b from-stone-800 to-stone-950 border-2 transition-all flex flex-col items-center justify-center shadow-lg active:scale-95 ${
            activeSpellMode === 'reinforce'
              ? 'border-sky-400 ring-4 ring-sky-500/40 scale-105'
              : rf.timer > 0
              ? 'border-stone-700 opacity-60 cursor-not-allowed'
              : 'border-amber-500 hover:border-amber-300 hover:scale-105'
          }`}
          title="召喚援軍 (快捷鍵: 1) - 在道路任意處部署 2 名民兵攔截怪物"
        >
          <span className="text-2xl">⚔️</span>
          <span className="absolute -bottom-1 text-[10px] font-bold bg-stone-900 border border-stone-700 px-1 rounded text-stone-300">
            [1]
          </span>

          {/* Cooldown Overlay */}
          {rf.timer > 0 && (
            <div className="absolute inset-0 rounded-full bg-black/75 flex items-center justify-center font-mono font-bold text-amber-300 text-sm">
              {Math.ceil(rf.timer)}s
            </div>
          )}
        </button>
        <span className="text-[11px] font-medium text-stone-300 mt-1 drop-shadow">民兵援軍</span>
      </div>

      {/* Spell 2: Rain of Fire */}
      <div className="flex flex-col items-center">
        <button
          onClick={() => onSelectSpell('meteor')}
          disabled={mt.timer > 0}
          className={`relative w-14 h-14 rounded-full bg-gradient-to-b from-stone-800 to-stone-950 border-2 transition-all flex flex-col items-center justify-center shadow-lg active:scale-95 ${
            activeSpellMode === 'meteor'
              ? 'border-rose-400 ring-4 ring-rose-500/40 scale-105'
              : mt.timer > 0
              ? 'border-stone-700 opacity-60 cursor-not-allowed'
              : 'border-amber-500 hover:border-amber-300 hover:scale-105'
          }`}
          title="火雨隕石 (快捷鍵: 2) - 降下天罰隕石，造成毀滅性範圍傷害"
        >
          <span className="text-2xl">☄️</span>
          <span className="absolute -bottom-1 text-[10px] font-bold bg-stone-900 border border-stone-700 px-1 rounded text-stone-300">
            [2]
          </span>

          {/* Cooldown Overlay */}
          {mt.timer > 0 && (
            <div className="absolute inset-0 rounded-full bg-black/75 flex items-center justify-center font-mono font-bold text-rose-300 text-sm">
              {Math.ceil(mt.timer)}s
            </div>
          )}
        </button>
        <span className="text-[11px] font-medium text-stone-300 mt-1 drop-shadow">火雨隕石</span>
      </div>

      {/* Hero Quick Command & Skill */}
      {hero && (
        <div className="flex items-center gap-2 pl-2 border-l border-stone-700/80">
          {/* Hero Selection Button */}
          <div className="flex flex-col items-center">
            <button
              onClick={onSelectHero}
              className={`relative w-14 h-14 rounded-full bg-gradient-to-b from-blue-900 to-stone-950 border-2 transition-all flex flex-col items-center justify-center shadow-lg active:scale-95 ${
                isHeroSelected
                  ? 'border-sky-300 ring-4 ring-sky-500/50 scale-105'
                  : hero.dead
                  ? 'border-stone-700 opacity-50'
                  : 'border-amber-400 hover:border-yellow-200 hover:scale-105'
              }`}
              title="選擇聖騎士英雄 (快捷鍵: 4 或點選英雄) - 點擊地面任意位置指揮走位"
            >
              <span className="text-2xl">🛡️</span>
              <span className="absolute -bottom-1 text-[10px] font-bold bg-stone-900 border border-stone-700 px-1 rounded text-stone-300">
                [4]
              </span>

              {/* Dead Respawn Overlay */}
              {hero.dead && (
                <div className="absolute inset-0 rounded-full bg-black/80 flex items-center justify-center font-mono font-bold text-red-400 text-xs text-center p-1 leading-none">
                  {Math.ceil(hero.respawnTimer)}s
                </div>
              )}
            </button>
            {/* Hero Health Bar */}
            <div className="w-12 h-1.5 bg-stone-950 rounded-full overflow-hidden mt-1 border border-stone-700">
              <div
                className="h-full bg-emerald-500 transition-all duration-200"
                style={{ width: `${Math.max(0, (hero.hp / hero.maxHp) * 100)}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-amber-200 mt-0.5 drop-shadow">傑拉德</span>
          </div>

          {/* Hero Active Skill Button */}
          <div className="flex flex-col items-center">
            <button
              onClick={onTriggerHeroSkill}
              disabled={hero.dead || hs.timer > 0}
              className={`relative w-12 h-12 rounded-full bg-gradient-to-b from-amber-700 to-stone-950 border-2 transition-all flex flex-col items-center justify-center shadow-lg active:scale-95 ${
                hero.dead || hs.timer > 0
                  ? 'border-stone-700 opacity-60 cursor-not-allowed'
                  : 'border-yellow-400 hover:border-yellow-200 hover:scale-105 ring-2 ring-amber-500/30'
              }`}
              title="聖光審判斬 (快捷鍵: 3) - 英雄向周圍爆發聖光，造成 150 點純粹傷害"
            >
              <span className="text-xl">✨</span>
              <span className="absolute -bottom-1 text-[9px] font-bold bg-stone-900 border border-stone-700 px-1 rounded text-stone-300">
                [3]
              </span>

              {/* Cooldown Overlay */}
              {hs.timer > 0 && (
                <div className="absolute inset-0 rounded-full bg-black/75 flex items-center justify-center font-mono font-bold text-amber-300 text-xs">
                  {Math.ceil(hs.timer)}s
                </div>
              )}
            </button>
            <span className="text-[10px] font-medium text-stone-300 mt-1 drop-shadow">聖光斬</span>
          </div>
        </div>
      )}
    </div>
  );
};
