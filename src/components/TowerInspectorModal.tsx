import React from 'react';
import { X, ArrowUpCircle, Flag, DollarSign, Sparkles } from 'lucide-react';
import { Tower } from '../game/entities';

interface TowerInspectorModalProps {
  tower: Tower | null;
  gold: number;
  onUpgrade: () => void;
  onSetRally: () => void;
  onSell: () => void;
  onClose: () => void;
}

export const TowerInspectorModal: React.FC<TowerInspectorModalProps> = ({
  tower,
  gold,
  onUpgrade,
  onSetRally,
  onSell,
  onClose,
}) => {
  if (!tower) return null;

  const nextUpgrade = tower.getUpgradeConfig();
  const canAffordUpgrade = nextUpgrade ? gold >= nextUpgrade.cost : false;
  const sellRefund = tower.getSellRefund();

  return (
    <div className="absolute top-14 right-4 z-20 pointer-events-auto select-none w-80 bg-stone-900/95 border-2 border-amber-700/80 rounded-xl shadow-2xl p-4 text-stone-200 backdrop-blur-xs">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-stone-800">
        <div className="flex items-center gap-2">
          <span className="text-2xl">
            {tower.category === 'ARCHER' && '🏹'}
            {tower.category === 'MAGE' && '🧙'}
            {tower.category === 'BARRACKS' && '🛡️'}
            {tower.category === 'BOMB' && '💣'}
          </span>
          <div>
            <h4 className="font-bold text-sm text-amber-300 leading-tight">{tower.cfg.name}</h4>
            <div className="flex items-center gap-1 text-[11px] text-stone-400">
              <span>等級 {tower.level}</span>
              <span>·</span>
              <span className="text-amber-400/90">
                {'⭐'.repeat(tower.level)}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-stone-400 hover:text-white rounded hover:bg-stone-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Current Stats */}
      <div className="py-2.5 text-xs space-y-1.5 text-stone-300">
        <div className="flex justify-between">
          <span className="text-stone-400">當前射程：</span>
          <span className="font-mono font-semibold">{tower.cfg.range} px</span>
        </div>
        {tower.category !== 'BARRACKS' ? (
          <>
            <div className="flex justify-between">
              <span className="text-stone-400">攻擊傷害：</span>
              <span className="font-mono font-semibold text-amber-300">
                {tower.cfg.dmgMin} ~ {tower.cfg.dmgMax}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">攻擊冷卻：</span>
              <span className="font-mono font-semibold">{tower.cfg.fireRate} 秒/發</span>
            </div>
            {tower.cfg.splash && (
              <div className="flex justify-between">
                <span className="text-stone-400">爆炸半徑：</span>
                <span className="font-mono font-semibold text-rose-300">{tower.cfg.splash} px</span>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex justify-between">
              <span className="text-stone-400">步兵單體傷害：</span>
              <span className="font-mono font-semibold text-amber-300">
                {tower.cfg.dmgMin} ~ {tower.cfg.dmgMax}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">士兵編制：</span>
              <span className="font-semibold text-emerald-400">3 名皇家步兵</span>
            </div>
          </>
        )}

        {/* Special ability description if present */}
        {tower.cfg.specialSkillName && (
          <div className="mt-2 p-2 rounded bg-amber-950/40 border border-amber-600/50 text-[11px]">
            <div className="flex items-center gap-1 font-bold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{tower.cfg.specialSkillName}</span>
            </div>
            <p className="text-stone-300 text-[10px] mt-0.5 leading-snug">
              {tower.cfg.specialSkillDesc}
            </p>
          </div>
        )}

        {/* Next Upgrade Comparison Preview */}
        {nextUpgrade && (
          <div className="mt-2.5 p-2 rounded-lg bg-emerald-950/50 border border-emerald-600/60 text-xs space-y-1">
            <div className="font-bold text-emerald-300 flex items-center justify-between pb-1 border-b border-emerald-800/60">
              <span>晉級預覽：LV {nextUpgrade.level} · {nextUpgrade.name}</span>
              <span className="text-amber-300 font-mono">{nextUpgrade.cost} 🪙</span>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 pt-1">
              <div>
                射程：<span className="text-stone-400">{tower.cfg.range}</span> ➜{' '}
                <b className="text-emerald-300">{nextUpgrade.range}px</b>
              </div>
              <div>
                傷害：<span className="text-stone-400">{tower.cfg.dmgMin}~{tower.cfg.dmgMax}</span> ➜{' '}
                <b className="text-emerald-300">{nextUpgrade.dmgMin}~{nextUpgrade.dmgMax}</b>
              </div>
            </div>
            {nextUpgrade.specialSkillName && (
              <div className="text-[10px] text-amber-200 pt-1 border-t border-emerald-800/60">
                ✨ 解鎖技能：<b>{nextUpgrade.specialSkillName}</b> ({nextUpgrade.specialSkillDesc})
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="pt-2 border-t border-stone-800 space-y-2">
        {/* Upgrade Button */}
        {nextUpgrade ? (
          <button
            onClick={onUpgrade}
            disabled={!canAffordUpgrade}
            className={`w-full py-2 px-3 rounded-lg border font-bold text-xs flex items-center justify-between transition-all ${
              canAffordUpgrade
                ? 'bg-gradient-to-r from-emerald-800 to-emerald-950 border-emerald-500 text-emerald-100 hover:brightness-110 shadow-md cursor-pointer'
                : 'bg-stone-950 border-stone-800 text-stone-500 cursor-not-allowed opacity-60'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <ArrowUpCircle className="w-4 h-4 text-emerald-400" />
              <span>升級至：{nextUpgrade.name}</span>
            </div>
            <span className="font-mono text-amber-300">{nextUpgrade.cost} 🪙</span>
          </button>
        ) : (
          <div className="w-full py-1.5 text-center text-xs font-semibold text-amber-400 bg-amber-950/30 border border-amber-800/40 rounded-lg">
            ⭐ 已達頂級傳奇要塞
          </div>
        )}

        {/* Rally Point Button (For Barracks only) */}
        {tower.category === 'BARRACKS' && (
          <button
            onClick={onSetRally}
            className="w-full py-1.5 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 border border-amber-600/70 text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5 text-amber-400" />
            <span>重新指派防守集結點 (Rally Point)</span>
          </button>
        )}

        {/* Sell Button */}
        <button
          onClick={onSell}
          className="w-full py-1.5 px-3 rounded-lg bg-stone-950 hover:bg-rose-950/50 border border-stone-800 hover:border-rose-700 text-stone-400 hover:text-rose-300 text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5" />
            <span>拆除並變賣</span>
          </div>
          <span className="font-mono text-amber-400">+{sellRefund} 🪙</span>
        </button>
      </div>
    </div>
  );
};
