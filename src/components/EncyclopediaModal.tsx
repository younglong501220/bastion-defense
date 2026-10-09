import React, { useState } from 'react';
import { X, Shield, Swords, Sparkles, BookOpen, AlertTriangle } from 'lucide-react';
import { TOWER_CONFIGS, ENEMY_DATABASE, HERO_CONFIG } from '../game/constants';
import { EnemyType, TowerCategory } from '../game/types';

interface EncyclopediaModalProps {
  onClose: () => void;
}

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'towers' | 'enemies' | 'tactics'>('towers');

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-40 p-4 pointer-events-auto select-none">
      <div className="w-full max-w-3xl max-h-[90vh] bg-stone-900 border-2 border-amber-700 rounded-xl shadow-2xl flex flex-col text-stone-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-stone-800 bg-stone-950/80">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-amber-400" />
            <h3 className="font-serif font-bold text-lg text-amber-300">
              王國戰略兵書與魔物圖鑑 (Kingdom Encyclopedia)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-white rounded-md hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-stone-800 bg-stone-950/40">
          <button
            onClick={() => setTab('towers')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
              tab === 'towers'
                ? 'bg-amber-600 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
            }`}
          >
            🏰 四大防禦塔分支
          </button>
          <button
            onClick={() => setTab('enemies')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
              tab === 'enemies'
                ? 'bg-amber-600 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
            }`}
          >
            👾 敵軍與首領圖鑑
          </button>
          <button
            onClick={() => setTab('tactics')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
              tab === 'tactics'
                ? 'bg-amber-600 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
            }`}
          >
            ⚔️ 英雄與兵法秘策
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* TAB 1: TOWERS */}
          {tab === 'towers' && (
            <div className="space-y-6">
              {(Object.keys(TOWER_CONFIGS) as TowerCategory[]).map((catKey) => {
                const towerGroup = TOWER_CONFIGS[catKey];
                return (
                  <div key={catKey} className="bg-stone-950/70 border border-stone-800 rounded-lg p-4">
                    <div className="flex items-center gap-2 pb-2 border-b border-stone-800">
                      <span className="text-2xl">{towerGroup.icon}</span>
                      <h4 className="font-bold text-amber-300 text-base">{towerGroup.name}</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                      {towerGroup.levels.map((lvl) => (
                        <div
                          key={lvl.level}
                          className="bg-stone-900 border border-stone-800/80 rounded-md p-3 text-xs"
                        >
                          <div className="flex items-center justify-between font-bold text-stone-100">
                            <span>
                              等級 {lvl.level} · {lvl.name}
                            </span>
                            <span className="text-amber-400 font-mono">{lvl.cost} 🪙</span>
                          </div>
                          <div className="text-stone-400 text-[11px] mt-1 space-x-2">
                            <span>射程: {lvl.range}px</span>
                            {lvl.fireRate > 0 && <span>攻速: {lvl.fireRate}s</span>}
                            <span>
                              傷害: {lvl.dmgMin}~{lvl.dmgMax}
                            </span>
                          </div>
                          <p className="text-stone-300 text-[11px] mt-1.5 leading-relaxed">
                            {lvl.desc}
                          </p>
                          {lvl.specialSkillName && (
                            <div className="mt-2 p-1.5 rounded bg-amber-950/30 border border-amber-600/40 text-[10px] text-amber-300">
                              <span className="font-bold">✨ 特殊技：{lvl.specialSkillName}</span>
                              <p className="text-stone-300 mt-0.5">{lvl.specialSkillDesc}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: ENEMIES */}
          {tab === 'enemies' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(Object.keys(ENEMY_DATABASE) as EnemyType[]).map((eKey) => {
                const enemy = ENEMY_DATABASE[eKey];
                return (
                  <div
                    key={eKey}
                    className="bg-stone-950/70 border border-stone-800 rounded-lg p-3 text-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-1.5 border-b border-stone-800">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full inline-block border border-black"
                            style={{ backgroundColor: enemy.color }}
                          />
                          <h4 className="font-bold text-stone-100 text-sm">{enemy.name}</h4>
                        </div>
                        <span className="text-amber-400 font-mono font-semibold">
                          +{enemy.reward} 🪙
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-2 text-[11px] text-stone-400">
                        <div>
                          生命值: <span className="font-mono text-emerald-400 font-semibold">{enemy.hp}</span>
                        </div>
                        <div>
                          近戰攻擊: <span className="font-mono text-rose-400 font-semibold">{enemy.dmg}</span>
                        </div>
                        <div>
                          移速: <span className="font-mono text-stone-200">{enemy.speed}</span>
                        </div>
                        <div>
                          護甲減傷: <span className="font-mono text-stone-200">{(enemy.armor * 100).toFixed(0)}%</span>
                        </div>
                        {enemy.magicResist > 0 && (
                          <div>
                            魔抗: <span className="font-mono text-purple-300">{(enemy.magicResist * 100).toFixed(0)}%</span>
                          </div>
                        )}
                        {enemy.isFlying && (
                          <div className="text-sky-400 font-semibold">
                            🦅 飛行魔物 (無視地面)
                          </div>
                        )}
                      </div>

                      <p className="text-stone-300 text-[11px] mt-2 leading-relaxed">
                        {enemy.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: TACTICS */}
          {tab === 'tactics' && (
            <div className="space-y-4 text-xs text-stone-300">
              {/* Hero Spotlight */}
              <div className="bg-stone-950/70 border border-amber-600/60 rounded-lg p-4">
                <div className="flex items-center gap-2 pb-2 border-b border-stone-800">
                  <span className="text-2xl">⭐</span>
                  <h4 className="font-bold text-amber-300 text-sm">{HERO_CONFIG.name}</h4>
                  <span className="text-[11px] text-stone-400">· {HERO_CONFIG.title}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 text-[11px] text-stone-400">
                  <div>生命值: <span className="text-emerald-400 font-mono">{HERO_CONFIG.maxHp}</span></div>
                  <div>傷害: <span className="text-amber-300 font-mono">{HERO_CONFIG.dmgMin}~{HERO_CONFIG.dmgMax}</span></div>
                  <div>護甲: <span className="text-stone-200 font-mono">{HERO_CONFIG.armor * 100}%</span></div>
                </div>
                <p className="mt-2 text-stone-300 leading-relaxed text-[11px]">
                  可隨時點擊英雄後指派移動到地圖任意防守要衝。英雄能同時牽制阻擋 2 名敵軍，脫離戰鬥 4 秒後具備強大回血機能。
                  主動技能【{HERO_CONFIG.skillName}】冷卻僅 16 秒，能爆發出致命的純粹神聖範圍斬擊！
                </p>
              </div>

              {/* Classic Core Strategies */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-stone-950/60 border border-stone-800 rounded-lg p-3">
                  <h5 className="font-bold text-amber-400 text-sm flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-amber-500" />
                    <span>肉盾聚怪 + 迫擊砲轟殺</span>
                  </h5>
                  <p className="mt-1 text-[11px] text-stone-400 leading-relaxed">
                    在道路拐彎要衝建造兵營並調整集結點。將怪物聚成一團後，迫擊砲兵的大範圍拋物線爆炸即可瞬間造成數倍傷害！
                  </p>
                </div>

                <div className="bg-stone-950/60 border border-stone-800 rounded-lg p-3">
                  <h5 className="font-bold text-purple-400 text-sm flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>重裝騎士剋星：魔法穿透</span>
                  </h5>
                  <p className="mt-1 text-[11px] text-stone-400 leading-relaxed">
                    墮落暗黑騎士具備高達 60% 物理減傷，箭塔與火砲攻擊宛如刮痧。唯有魔法塔能無視防禦，直擊靈魂核心。
                  </p>
                </div>

                <div className="bg-stone-950/60 border border-stone-800 rounded-lg p-3">
                  <h5 className="font-bold text-sky-400 text-sm flex items-center gap-1.5">
                    <Swords className="w-4 h-4 text-sky-400" />
                    <span>及時召喚民兵救場</span>
                  </h5>
                  <p className="mt-1 text-[11px] text-stone-400 leading-relaxed">
                    快捷鍵 [1] 的民兵援軍冷卻極短 (12秒)。當戰狼等極速怪物即將衝破防線時，立即在其行徑正前方召喚民兵將其強制攔截。
                  </p>
                </div>

                <div className="bg-stone-950/60 border border-stone-800 rounded-lg p-3">
                  <h5 className="font-bold text-rose-400 text-sm flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>石像鬼飛行防空佈局</span>
                  </h5>
                  <p className="mt-1 text-[11px] text-stone-400 leading-relaxed">
                    黑羽石像鬼會飛越所有路面士兵與炮彈轟炸。若全場只建兵營與迫擊砲將無力回天，需在關鍵路段搭配遊俠箭塔與法師塔。
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
