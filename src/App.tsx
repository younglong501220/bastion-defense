/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './game/GameEngine';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './game/constants';
import { TopBar } from './components/TopBar';
import { SpellBar } from './components/SpellBar';
import { WaveCallerButton } from './components/WaveCallerButton';
import { BuildMenuModal } from './components/BuildMenuModal';
import { TowerInspectorModal } from './components/TowerInspectorModal';
import { EncyclopediaModal } from './components/EncyclopediaModal';
import { StageSelectModal } from './components/StageSelectModal';
import { VictoryModal } from './components/VictoryModal';
import { GameOverModal } from './components/GameOverModal';
import { BattleLogPanel } from './components/BattleLogPanel';
import { TutorialOverlay } from './components/TutorialOverlay';
import { STAGES } from './game/maps';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // React state mirroring engine for reactivity
  const [engine, setEngine] = useState<GameEngine | null>(null);
  const [tick, setTick] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<any>(null);

  // Modals & Tutorial state
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState(false);
  const [isStageSelectOpen, setIsStageSelectOpen] = useState(false);
  const [isBattleLogOpen, setIsBattleLogOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<number>(() => {
    return localStorage.getItem('kr_tutorial_done') === 'true' ? 0 : 1;
  });

  // Trigger state refresh
  const triggerUpdate = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  // Tutorial Auto-Progression Tracker
  useEffect(() => {
    if (!engine || tutorialStep === 0 || tutorialStep === 4) return;
    if (tutorialStep === 1 && engine.towers.length > 0) {
      setTutorialStep(2);
    } else if (tutorialStep === 2 && engine.soldiers.some((s) => s.isReinforce)) {
      setTutorialStep(3);
    } else if (tutorialStep === 3 && (engine.waveInProgress || engine.currentWave > 0)) {
      setTutorialStep(4);
    }
  }, [engine, tick, tutorialStep]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  // Initialize GameEngine
  useEffect(() => {
    if (!canvasRef.current) return;
    const newEngine = new GameEngine(canvasRef.current, 0);
    newEngine.onStateChange = triggerUpdate;
    newEngine.onToast = showToast;
    newEngine.start();
    engineRef.current = newEngine;
    setEngine(newEngine);

    return () => {
      newEngine.stop();
    };
  }, [triggerUpdate, showToast]);

  // Global Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const currentEngine = engineRef.current;
      if (!currentEngine) return;

      if (e.key === '1') {
        currentEngine.activateSpellMode('reinforce');
      } else if (e.key === '2') {
        currentEngine.activateSpellMode('meteor');
      } else if (e.key === '3') {
        currentEngine.triggerHeroSkill();
      } else if (e.key === '4') {
        currentEngine.isHeroSelected = !currentEngine.isHeroSelected;
        currentEngine.selectedPlot = null;
        currentEngine.selectedTower = null;
        triggerUpdate();
      } else if (e.key === 'l' || e.key === 'L') {
        setIsBattleLogOpen((prev) => !prev);
      } else if (e.key === 'u' || e.key === 'U') {
        if (currentEngine.selectedTower) {
          currentEngine.upgradeTower(currentEngine.selectedTower);
          triggerUpdate();
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        currentEngine.isPaused = !currentEngine.isPaused;
        triggerUpdate();
      } else if (e.key === 'Escape') {
        currentEngine.cancelSpellMode();
        currentEngine.selectedPlot = null;
        currentEngine.selectedTower = null;
        currentEngine.isHeroSelected = false;
        setIsEncyclopediaOpen(false);
        setIsStageSelectOpen(false);
        setIsBattleLogOpen(false);
        triggerUpdate();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerUpdate]);

  // Canvas Click handling (supports both mouse and touch)
  const handleCanvasClick = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const currentEngine = engineRef.current || engine;
    if (!currentEngine || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;

    let clientX = 0;
    let clientY = 0;
    if ('changedTouches' in e && e.changedTouches.length > 0) {
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    } else {
      return;
    }

    const mx = (clientX - rect.left) * scaleX;
    const my = (clientY - rect.top) * scaleY;

    currentEngine.handleCanvasClick(mx, my);
    triggerUpdate();
  };

  return (
    <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-2 sm:p-4 text-stone-100 font-sans selection:bg-amber-600 selection:text-white">
      {/* Outer Game Cabinet / Board Container */}
      <div className="relative w-full max-w-[960px] bg-stone-900 border-4 border-amber-900/90 rounded-xl shadow-2xl shadow-black/80 overflow-hidden flex flex-col">
        {/* Top Header / HUD */}
        <TopBar
          lives={engine ? engine.lives : 20}
          gold={engine ? engine.gold : 380}
          wave={engine ? engine.currentWave : 0}
          maxWaves={engine ? engine.maxWaves : 8}
          stageName={engine ? engine.currentStage.name : '翠綠前哨'}
          gameSpeed={engine ? engine.gameSpeed : 1}
          isPaused={engine ? engine.isPaused : false}
          isBattleLogOpen={isBattleLogOpen}
          onToggleBattleLog={() => setIsBattleLogOpen(!isBattleLogOpen)}
          onToggleSpeed={() => {
            if (engine) {
              engine.gameSpeed = engine.gameSpeed === 1 ? 2 : 1;
              triggerUpdate();
            }
          }}
          onTogglePause={() => {
            if (engine) {
              engine.isPaused = !engine.isPaused;
              triggerUpdate();
            }
          }}
          onRestart={() => {
            if (engine) {
              engine.loadStage(engine.currentStageIndex);
              triggerUpdate();
            }
          }}
          onOpenStageSelect={() => setIsStageSelectOpen(true)}
          onOpenEncyclopedia={() => setIsEncyclopediaOpen(true)}
          onOpenTutorial={() => setTutorialStep(1)}
          forceUpdate={triggerUpdate}
        />

        {/* Canvas Battlefield Area */}
        <div data-lf="frame" className="relative w-full aspect-[960/600] bg-stone-950 overflow-hidden">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onClick={handleCanvasClick}
            onTouchEnd={handleCanvasClick}
            className="w-full h-full block cursor-crosshair select-none touch-none"
          />

          {/* Interactive Tutorial Layer */}
          <TutorialOverlay
            step={tutorialStep}
            onClose={() => {
              setTutorialStep(0);
              localStorage.setItem('kr_tutorial_done', 'true');
            }}
            onSkip={() => {
              setTutorialStep(0);
              localStorage.setItem('kr_tutorial_done', 'true');
            }}
          />

          {/* Floating Battle Log & Damage Meter Panel */}
          {engine && (
            <BattleLogPanel
              isOpen={isBattleLogOpen}
              onToggle={() => setIsBattleLogOpen(!isBattleLogOpen)}
              damageStats={engine.damageStats}
              combatLogs={engine.combatLogs}
              currentWave={engine.currentWave}
              maxWaves={engine.maxWaves}
              currentWaveEnemiesList={engine.currentWaveEnemiesList}
              activeEnemiesCount={engine.enemies.length}
            />
          )}

          {/* Toast Notification Banner */}
          {toastMessage && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-stone-950/90 border border-amber-500/80 px-4 py-1.5 rounded-full text-amber-200 text-xs font-semibold shadow-lg z-30 pointer-events-none animate-fade-in flex items-center gap-2">
              <span>🔔</span>
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Spell Bar (Bottom-Left) */}
          {engine && (
            <SpellBar
              spells={engine.spells}
              activeSpellMode={engine.activeSpellMode}
              hero={engine.hero}
              isHeroSelected={engine.isHeroSelected}
              onSelectSpell={(mode) => {
                engine.activateSpellMode(mode);
                triggerUpdate();
              }}
              onTriggerHeroSkill={() => {
                engine.triggerHeroSkill();
                triggerUpdate();
              }}
              onSelectHero={() => {
                engine.isHeroSelected = !engine.isHeroSelected;
                engine.selectedPlot = null;
                engine.selectedTower = null;
                triggerUpdate();
              }}
            />
          )}

          {/* Wave Caller Button (Bottom-Right) */}
          {engine && (
            <WaveCallerButton
              currentWave={engine.currentWave}
              maxWaves={engine.maxWaves}
              waveInProgress={engine.waveInProgress}
              onCallWave={() => {
                engine.callEarlyWave();
                triggerUpdate();
              }}
            />
          )}

          {/* Build Tower Modal (When Empty Plot Selected) */}
          {engine && engine.selectedPlot && (
            <BuildMenuModal
              plot={engine.selectedPlot}
              gold={engine.gold}
              onBuild={(category) => {
                if (engine.selectedPlot) {
                  engine.buildTower(engine.selectedPlot, category);
                  triggerUpdate();
                }
              }}
              onClose={() => {
                engine.selectedPlot = null;
                triggerUpdate();
              }}
            />
          )}

          {/* Tower Inspector Modal (When Existing Tower Selected) */}
          {engine && engine.selectedTower && (
            <TowerInspectorModal
              tower={engine.selectedTower}
              gold={engine.gold}
              onUpgrade={() => {
                if (engine.selectedTower) {
                  engine.upgradeTower(engine.selectedTower);
                  triggerUpdate();
                }
              }}
              onSetRally={() => {
                if (engine.selectedTower) {
                  engine.activateSpellMode('rally', engine.selectedTower);
                  triggerUpdate();
                }
              }}
              onSell={() => {
                if (engine.selectedTower) {
                  engine.sellTower(engine.selectedTower);
                  triggerUpdate();
                }
              }}
              onClose={() => {
                engine.selectedTower = null;
                triggerUpdate();
              }}
            />
          )}

          {/* Victory Modal */}
          {engine && engine.isVictory && (
            <VictoryModal
              lives={engine.lives}
              initialLives={engine.currentStage.initialLives}
              hasNextStage={engine.currentStageIndex < STAGES.length - 1}
              onNextStage={() => {
                engine.loadStage(engine.currentStageIndex + 1);
                triggerUpdate();
              }}
              onRestart={() => {
                engine.loadStage(engine.currentStageIndex);
                triggerUpdate();
              }}
            />
          )}

          {/* Game Over Modal */}
          {engine && engine.isGameOver && (
            <GameOverModal
              onRestart={() => {
                engine.loadStage(engine.currentStageIndex);
                triggerUpdate();
              }}
            />
          )}
        </div>

        {/* Global Modals */}
        {isEncyclopediaOpen && (
          <EncyclopediaModal onClose={() => setIsEncyclopediaOpen(false)} />
        )}

        {isStageSelectOpen && engine && (
          <StageSelectModal
            currentStageIndex={engine.currentStageIndex}
            onSelectStage={(idx) => {
              engine.loadStage(idx);
              triggerUpdate();
            }}
            onClose={() => setIsStageSelectOpen(false)}
          />
        )}
      </div>

      {/* Footer Controls & Tips */}
      <footer className="mt-3 text-stone-400 text-xs flex flex-wrap items-center justify-center gap-4 text-center">
        <span>快捷鍵：[1] 召喚援軍 · [2] 火雨隕石 · [3] 英雄聖光斬 · [4] 操控英雄 · [U] 升級選中塔 · [L] 戰鬥日誌 · [空白鍵] 暫停</span>
        <span>·</span>
        <span className="text-amber-400/90 font-medium">城堡塔防 Bastion Defense · 原創 2D 策略塔防</span>
      </footer>
    </div>
  );
}
