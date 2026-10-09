import React from 'react';
import { X, ShieldAlert, Zap, Target, Crosshair } from 'lucide-react';
import { TOWER_CONFIGS } from '../game/constants';
import { Plot, TowerCategory } from '../game/types';

interface BuildMenuModalProps {
  plot: Plot | null;
  gold: number;
  onBuild: (category: TowerCategory) => void;
  onClose: () => void;
}

export const BuildMenuModal: React.FC<BuildMenuModalProps> = ({
  plot,
  gold,
  onBuild,
  onClose,
}) => {
  if (!plot) return null;

  const towerOptions: {
    key: TowerCategory;
    icon: string;
    name: string;
    badge: string;
    desc: string;
    cost: number;
    stat: string;
    accent: string;
  }[] = [
    {
      key: 'ARCHER',
      icon: '🏹',
      name: TOWER_CONFIGS.ARCHER.levels[0].name,
      badge: '高攻速 · 防空',
      desc: '極速物理單體狙殺，有效清除雜兵與空中飛行敵軍。',
      cost: TOWER_CONFIGS.ARCHER.levels[0].cost,
      stat: `傷害: 10~14 | 攻速: 極快`,
      accent: 'border-emerald-500/80 hover:bg-emerald-950/40 text-emerald-300',
    },
    {
      key: 'MAGE',
      icon: '🧙',
      name: TOWER_CONFIGS.MAGE.levels[0].name,
      badge: '破甲魔法 · 穿透',
      desc: '奧術能量彈，無視敵人物理護甲，重裝騎士剋星。',
      cost: TOWER_CONFIGS.MAGE.levels[0].cost,
      stat: `傷害: 32~42 | 穿透物理護甲`,
      accent: 'border-purple-500/80 hover:bg-purple-950/40 text-purple-300',
    },
    {
      key: 'BARRACKS',
      icon: '🛡️',
      name: TOWER_CONFIGS.BARRACKS.levels[0].name,
      badge: '肉身攔截 · 牽制',
      desc: '派遣 3 名士兵駐守道路，肉身擋怪展開近身死鬥。',
      cost: TOWER_CONFIGS.BARRACKS.levels[0].cost,
      stat: `3 名步兵 | 陣亡 8 秒後重生`,
      accent: 'border-blue-500/80 hover:bg-blue-950/40 text-blue-300',
    },
    {
      key: 'BOMB',
      icon: '💣',
      name: TOWER_CONFIGS.BOMB.levels[0].name,
      badge: '範圍群傷 · 拋物線',
      desc: '重型火砲濺射轟炸，配合步兵聚怪輸出最大化。',
      cost: TOWER_CONFIGS.BOMB.levels[0].cost,
      stat: `範圍: 65px | 傷害: 40~65`,
      accent: 'border-rose-500/80 hover:bg-rose-950/40 text-rose-300',
    },
  ];

  return (
    <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-30 pointer-events-auto p-4 select-none">
      <div className="w-full max-w-lg bg-stone-900 border-2 border-amber-700/80 rounded-xl shadow-2xl p-5 text-stone-200">
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏰</span>
            <h3 className="font-serif font-bold text-lg text-amber-300">防禦工事興建工坊</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-white rounded-md hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-stone-400 my-3">
          請選擇要在該地塊修築的防禦塔。四種體系各具戰術剋制效果：
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {towerOptions.map((opt) => {
            const canAfford = gold >= opt.cost;
            return (
              <button
                key={opt.key}
                disabled={!canAfford}
                onClick={() => onBuild(opt.key)}
                className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all ${
                  canAfford
                    ? `${opt.accent} bg-stone-950/60 hover:scale-[1.02] shadow-md cursor-pointer`
                    : 'border-stone-800 bg-stone-950/40 opacity-50 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{opt.icon}</span>
                      <span className="font-bold text-sm text-stone-100">{opt.name}</span>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold px-2 py-0.5 rounded border ${
                        canAfford
                          ? 'bg-amber-950 border-amber-600 text-amber-300'
                          : 'bg-stone-900 border-stone-700 text-stone-500'
                      }`}
                    >
                      {opt.cost} 🪙
                    </span>
                  </div>

                  <span className="inline-block text-[11px] font-semibold text-amber-400/90 mt-1">
                    {opt.badge}
                  </span>
                  <p className="text-[11px] text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                    {opt.desc}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-stone-800/80 text-[10px] text-stone-400 flex items-center justify-between">
                  <span>{opt.stat}</span>
                  {!canAfford && <span className="text-rose-400 font-semibold">金幣不足</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
