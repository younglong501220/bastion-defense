import { CANVAS_HEIGHT, CANVAS_WIDTH, ENEMY_DATABASE, TOWER_CONFIGS } from './constants';
import {
  BombProjectile,
  dist,
  Enemy,
  Hero,
  MeteorStrike,
  Projectile,
  Soldier,
  Tower,
  VisualParticle,
} from './entities';
import { STAGES } from './maps';
import { sound } from './sound';
import {
  CombatLogEntry,
  DamageRecord,
  DamageSource,
  DamageStatsMap,
  Decal,
  EnemyType,
  FloatingText,
  Plot,
  Point,
  StageConfig,
  TowerCategory,
  WaveConfig,
  WaveGroup,
} from './types';

export interface SpellsState {
  reinforce: { cd: number; timer: number; name: string };
  meteor: { cd: number; timer: number; name: string };
  heroSkill: { cd: number; timer: number; name: string };
}

export class GameEngine {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;

  public currentStageIndex: number = 0;
  public currentStage: StageConfig;

  // Game economy and progress
  public lives: number = 20;
  public gold: number = 380;
  public currentWave: number = 0;
  public maxWaves: number = 8;
  public waveInProgress: boolean = false;
  public isPaused: boolean = false;
  public gameSpeed: number = 1; // 1 or 2
  public isVictory: boolean = false;
  public isGameOver: boolean = false;

  // Damage Meter & Combat Log Statistics
  public damageStats: DamageStatsMap = {
    ARCHER: { totalDamage: 0, killCount: 0 },
    MAGE: { totalDamage: 0, killCount: 0 },
    BARRACKS: { totalDamage: 0, killCount: 0 },
    BOMB: { totalDamage: 0, killCount: 0 },
    HERO: { totalDamage: 0, killCount: 0 },
    SPELLS: { totalDamage: 0, killCount: 0 },
  };
  public combatLogs: CombatLogEntry[] = [];
  public currentWaveEnemiesList: { type: string; name: string; count: number; desc: string; isFlying?: boolean }[] = [];

  // Entities
  public plots: Plot[] = [];
  public towers: Tower[] = [];
  public enemies: Enemy[] = [];
  public soldiers: Soldier[] = [];
  public hero: Hero | null = null;
  public projectiles: Projectile[] = [];
  public bombProjectiles: BombProjectile[] = [];
  public meteors: MeteorStrike[] = [];
  public particles: VisualParticle[] = [];
  public decals: Decal[] = [];
  public floatingTexts: FloatingText[] = [];

  // Cached Terrain Canvas for optimal 60fps rendering
  private terrainCanvas: HTMLCanvasElement = document.createElement('canvas');

  // Active spells
  public spells: SpellsState = {
    reinforce: { cd: 12, timer: 0, name: '召喚援軍' },
    meteor: { cd: 25, timer: 0, name: '火雨隕石' },
    heroSkill: { cd: 16, timer: 0, name: '聖光審判' },
  };

  // Interaction selections
  public selectedPlot: Plot | null = null;
  public selectedTower: Tower | null = null;
  public isHeroSelected: boolean = false;
  public activeSpellMode: 'reinforce' | 'meteor' | 'rally' | null = null;
  public rallyTower: Tower | null = null;

  // Wave Spawner state
  private waveSpawnQueue: {
    group: WaveGroup;
    spawnedCount: number;
    nextSpawnTimer: number;
    path: Point[];
  }[] = [];
  private enemyIdCounter: number = 1;
  private floatingTextIdCounter: number = 1;

  // Screen shake
  public screenShakeIntensity: number = 0;

  // Callbacks for UI updates
  public onStateChange?: () => void;
  public onToast?: (msg: string) => void;

  private lastTime: number = 0;
  private animationId: number | null = null;

  constructor(canvas: HTMLCanvasElement, stageIndex: number = 0) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.currentStageIndex = stageIndex;
    this.currentStage = STAGES[stageIndex] || STAGES[0];
    this.loadStage(this.currentStageIndex);
  }

  public recordDamage(source: DamageSource, amount: number, isKill: boolean) {
    if (!this.damageStats[source]) {
      this.damageStats[source] = { totalDamage: 0, killCount: 0 };
    }
    this.damageStats[source].totalDamage += Math.round(amount);
    if (isKill) {
      this.damageStats[source].killCount += 1;
    }
  }

  public addCombatLog(entry: { text: string; type: CombatLogEntry['type'] }) {
    const d = new Date();
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    this.combatLogs.unshift({
      id: Date.now() + Math.random(),
      time: `${mm}:${ss}`,
      text: entry.text,
      type: entry.type,
    });
    if (this.combatLogs.length > 35) {
      this.combatLogs.pop();
    }
    if (this.onStateChange) this.onStateChange();
  }

  public loadStage(index: number) {
    this.currentStageIndex = index;
    this.currentStage = STAGES[index] || STAGES[0];
    this.lives = this.currentStage.initialLives;
    this.gold = this.currentStage.initialGold;
    this.currentWave = 0;
    this.maxWaves = this.currentStage.waves.length;
    this.waveInProgress = false;
    this.isVictory = false;
    this.isGameOver = false;

    // Reset damage meter
    this.damageStats = {
      ARCHER: { totalDamage: 0, killCount: 0 },
      MAGE: { totalDamage: 0, killCount: 0 },
      BARRACKS: { totalDamage: 0, killCount: 0 },
      BOMB: { totalDamage: 0, killCount: 0 },
      HERO: { totalDamage: 0, killCount: 0 },
      SPELLS: { totalDamage: 0, killCount: 0 },
    };
    this.combatLogs = [];
    this.currentWaveEnemiesList = [];

    this.addCombatLog({
      text: `🏰 進駐【${this.currentStage.name}】！組織防禦陣地捍衛王國！`,
      type: 'alert',
    });

    // Reset entities
    this.plots = this.currentStage.plots.map((p) => ({
      id: p.id,
      x: p.x,
      y: p.y,
      tower: null,
    }));
    this.towers = [];
    this.enemies = [];
    this.soldiers = [];
    this.projectiles = [];
    this.bombProjectiles = [];
    this.meteors = [];
    this.particles = [];
    this.decals = [];
    this.floatingTexts = [];
    this.waveSpawnQueue = [];

    // Reset Spells
    this.spells.reinforce.timer = 0;
    this.spells.meteor.timer = 0;
    this.spells.heroSkill.timer = 0;

    // Spawn Hero near the first path entrance
    const heroInitPath = this.currentStage.paths[0];
    const heroX = heroInitPath[1]?.x || 200;
    const heroY = heroInitPath[1]?.y || 200;
    this.hero = new Hero(heroX, heroY);

    this.selectedPlot = null;
    this.selectedTower = null;
    this.isHeroSelected = false;
    this.activeSpellMode = null;
    this.rallyTower = null;

    this.renderTerrainToCache();

    if (this.onStateChange) this.onStateChange();
  }

  public start() {
    this.lastTime = performance.now();
    const frame = (time: number) => {
      try {
        const rawDt =
          isNaN(time) || isNaN(this.lastTime)
            ? 0.016
            : Math.max(0, Math.min((time - this.lastTime) / 1000, 0.1));
        this.lastTime = time;

        if (!this.isPaused) {
          const dt = rawDt * this.gameSpeed;
          this.update(dt);
        }
        this.render();
      } catch (err) {
        console.error('Game frame error caught:', err);
      } finally {
        this.animationId = requestAnimationFrame(frame);
      }
    };
    this.animationId = requestAnimationFrame(frame);
  }

  public stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public triggerScreenShake(intensity: number) {
    this.screenShakeIntensity = Math.max(this.screenShakeIntensity, intensity);
  }

  public addFloatingText(x: number, y: number, text: string, color: string = '#ffffff', size: number = 13) {
    if (this.floatingTexts.length > 40) {
      this.floatingTexts.splice(0, this.floatingTexts.length - 40);
    }
    this.floatingTexts.push({
      id: this.floatingTextIdCounter++,
      x,
      y,
      text,
      color,
      size,
      life: 0.9,
    });
  }

  public findNearestRoadPoint(x: number, y: number): Point {
    let nearest: Point = { x, y };
    let minDist = 999999;

    for (const path of this.currentStage.paths) {
      for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i + 1];
        // Sample points along the segment
        for (let t = 0; t <= 1; t += 0.2) {
          const px = p1.x + (p2.x - p1.x) * t;
          const py = p1.y + (p2.y - p1.y) * t;
          const d = Math.hypot(px - x, py - y);
          if (d < minDist) {
            minDist = d;
            nearest = { x: px, y: py };
          }
        }
      }
    }
    return nearest;
  }

  // Early wave call bonus (Kingdom Rush signature mechanic!)
  public callEarlyWave(): boolean {
    if (this.isVictory || this.isGameOver) return false;
    if (this.currentWave >= this.maxWaves && !this.waveInProgress) return false;

    // Bonus gold for calling early
    const earlyBonus = this.waveInProgress ? 25 : 0;
    if (earlyBonus > 0) {
      this.gold += earlyBonus;
      sound.coin();
      this.addFloatingText(480, 200, `早波獎勵 +${earlyBonus}🪙`, '#facc15', 16);
    }

    this.startNextWave();
    return true;
  }

  public startNextWave() {
    if (this.currentWave >= this.maxWaves) return;

    this.currentWave++;
    this.waveInProgress = true;
    sound.horn();

    const waveCfg = this.currentStage.waves[this.currentWave - 1];
    if (waveCfg.tip && this.onToast) {
      this.onToast(waveCfg.tip);
    }

    // Populate current wave enemies list for battle log panel
    const countsMap: Record<string, number> = {};
    for (const group of waveCfg.groups) {
      countsMap[group.type] = (countsMap[group.type] || 0) + group.count;
    }
    this.currentWaveEnemiesList = Object.entries(countsMap).map(([typeKey, count]) => {
      const stats = ENEMY_DATABASE[typeKey as EnemyType];
      return {
        type: typeKey,
        name: stats?.name || typeKey,
        count,
        desc: stats?.desc || '',
        isFlying: stats?.isFlying,
      };
    });

    const totalEnemiesCount = waveCfg.groups.reduce((acc, g) => acc + g.count, 0);
    this.addCombatLog({
      text: `🌊 第 ${this.currentWave} 波大軍襲來！（共 ${totalEnemiesCount} 名敵軍，難度提升 +${((this.currentWave - 1) * 9)}%）`,
      type: 'wave',
    });

    // Populate spawn queue
    this.waveSpawnQueue = [];
    for (const group of waveCfg.groups) {
      const pathIndex = group.pathIndex !== undefined ? group.pathIndex % this.currentStage.paths.length : 0;
      const path = this.currentStage.paths[pathIndex];
      this.waveSpawnQueue.push({
        group,
        spawnedCount: 0,
        nextSpawnTimer: group.delay,
        path,
      });
    }

    if (this.onStateChange) this.onStateChange();
  }

  // ----------------------------------------------------
  // TOWER ACTIONS
  // ----------------------------------------------------
  public buildTower(plot: Plot, category: TowerCategory): boolean {
    const cfg = TOWER_CONFIGS[category].levels[0];
    if (this.gold < cfg.cost) {
      if (this.onToast) this.onToast('金幣不足，無法建造！');
      return false;
    }

    this.gold -= cfg.cost;
    sound.buildTower();

    const tower = new Tower(plot.x, plot.y, category, 1);
    plot.tower = tower;
    this.towers.push(tower);

    if (category === 'BARRACKS') {
      tower.spawnBarracksSquad(this);
    }

    this.selectedPlot = null;
    this.selectedTower = tower;
    this.addCombatLog({
      text: `🔨 興建【${cfg.name}】（花費 ${cfg.cost} 🪙）`,
      type: 'upgrade',
    });
    if (this.onStateChange) this.onStateChange();
    return true;
  }

  public upgradeTower(tower: Tower): boolean {
    const success = tower.upgrade(this);
    if (!success) {
      if (this.onToast) this.onToast('金幣不足或已達最高等級！');
      return false;
    }
    if (this.onStateChange) this.onStateChange();
    return true;
  }

  public sellTower(tower: Tower): boolean {
    const refund = tower.getSellRefund();
    this.gold += refund;
    sound.coin();
    this.addFloatingText(tower.x, tower.y - 15, `+${refund}🪙`, '#facc15', 14);

    this.addCombatLog({
      text: `💰 變賣【${tower.cfg.name}】，回收 +${refund} 🪙`,
      type: 'alert',
    });

    // Remove from plots
    const plot = this.plots.find((p) => p.tower === tower);
    if (plot) plot.tower = null;

    // Remove soldiers
    if (tower.category === 'BARRACKS') {
      for (const s of tower.soldiers) {
        s.dead = true;
        if (s.engagedEnemy) {
          s.engagedEnemy.isBlocked = false;
          s.engagedEnemy.blockedBy = null;
        }
      }
      this.soldiers = this.soldiers.filter((s) => s.homeTower !== tower);
    }

    this.towers = this.towers.filter((t) => t !== tower);
    this.selectedTower = null;
    if (this.onStateChange) this.onStateChange();
    return true;
  }

  // ----------------------------------------------------
  // SPELLS & SKILLS
  // ----------------------------------------------------
  public activateSpellMode(mode: 'reinforce' | 'meteor' | 'rally', tower?: Tower) {
    if (mode === 'reinforce' && this.spells.reinforce.timer > 0) return;
    if (mode === 'meteor' && this.spells.meteor.timer > 0) return;

    if (this.activeSpellMode === mode) {
      this.cancelSpellMode();
    } else {
      this.activeSpellMode = mode;
      this.rallyTower = tower || null;
      if (this.onToast) {
        if (mode === 'reinforce') this.onToast('請點擊戰場任意路徑以派遣援軍！');
        if (mode === 'meteor') this.onToast('請點擊戰場降下火雨隕石！');
        if (mode === 'rally') this.onToast('請點擊防區路徑重新設置士兵集結點！');
      }
    }
    if (this.onStateChange) this.onStateChange();
  }

  public cancelSpellMode() {
    this.activeSpellMode = null;
    this.rallyTower = null;
    if (this.onStateChange) this.onStateChange();
  }

  public castReinforce(x: number, y: number) {
    this.spells.reinforce.timer = this.spells.reinforce.cd;
    sound.reinforce();

    // Spawn 2 brave militia soldiers
    const m1 = new Soldier(x - 12, y, {
      hp: 75,
      dmg: 8,
      isReinforce: true,
      duration: 18,
    });
    const m2 = new Soldier(x + 12, y, {
      hp: 75,
      dmg: 8,
      isReinforce: true,
      duration: 18,
    });
    this.soldiers.push(m1, m2);
    this.addFloatingText(x, y - 20, '王國民兵就緒！', '#38bdf8', 14);
    this.cancelSpellMode();
  }

  public castMeteor(x: number, y: number) {
    this.spells.meteor.timer = this.spells.meteor.cd;
    sound.meteor();
    this.meteors.push(new MeteorStrike(x, y));
    this.cancelSpellMode();
  }

  public triggerHeroSkill(): boolean {
    if (!this.hero || this.hero.dead || this.hero.skillCooldownTimer > 0) return false;
    const ok = this.hero.castSkill(this);
    if (ok) {
      this.spells.heroSkill.timer = this.hero.maxSkillCooldown;
      if (this.onStateChange) this.onStateChange();
    }
    return ok;
  }

  // ----------------------------------------------------
  // UPDATE LOOP
  // ----------------------------------------------------
  public update(dt: number) {
    // Screen Shake decay
    if (this.screenShakeIntensity > 0) {
      this.screenShakeIntensity = Math.max(0, this.screenShakeIntensity - dt * 25);
    }

    // Spell cooldowns
    for (const key of Object.keys(this.spells) as (keyof SpellsState)[]) {
      if (this.spells[key].timer > 0) {
        this.spells[key].timer = Math.max(0, this.spells[key].timer - dt);
      }
    }

    // Hero skill sync
    if (this.hero) {
      this.spells.heroSkill.timer = this.hero.skillCooldownTimer;
    }

    // Wave Spawner
    if (this.waveInProgress && this.waveSpawnQueue.length > 0) {
      for (const item of this.waveSpawnQueue) {
        if (item.spawnedCount < item.group.count) {
          item.nextSpawnTimer -= dt;
          if (item.nextSpawnTimer <= 0) {
            item.nextSpawnTimer = item.group.interval;
            item.spawnedCount++;
            const enemy = new Enemy(this.enemyIdCounter++, item.group.type, item.path, this.currentWave);
            this.enemies.push(enemy);

            if (enemy.type === 'boss_juggernaut') {
              this.addCombatLog({
                text: `🚨 終極警報！【鋼鐵巨神兵·滅絕者】首領踏入戰場！全軍警戒！`,
                type: 'boss',
              });
            } else if (enemy.elite !== 'none') {
              this.addCombatLog({
                text: `⚠️ 精英魔物突擊：${enemy.eliteTitle}${enemy.stats.name} 現身！戰力激增！`,
                type: 'elite',
              });
            }
          }
        }
      }
      // Check if all groups finished spawning
      const allSpawned = this.waveSpawnQueue.every((q) => q.spawnedCount >= q.group.count);
      if (allSpawned) {
        this.waveSpawnQueue = [];
      }
    }

    // Update Hero
    if (this.hero) {
      try {
        this.hero.update(dt, this);
      } catch (err) {
        console.error('Hero update error:', err);
      }
    }

    // Update Soldiers
    for (let i = this.soldiers.length - 1; i >= 0; i--) {
      const s = this.soldiers[i];
      try {
        s.update(dt, this);
      } catch (err) {
        console.error('Soldier update error:', err);
      }
      if (s.dead && s.isReinforce) {
        this.soldiers.splice(i, 1);
      }
    }

    // Update Towers
    for (const tower of this.towers) {
      try {
        tower.update(dt, this);
      } catch (err) {
        console.error('Tower update error:', err);
      }
    }

    // Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.update(dt, this);
      if (p.dead) this.projectiles.splice(i, 1);
    }

    // Update Bomb Projectiles
    for (let i = this.bombProjectiles.length - 1; i >= 0; i--) {
      const b = this.bombProjectiles[i];
      b.update(dt, this);
      if (b.dead) this.bombProjectiles.splice(i, 1);
    }

    // Update Meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.update(dt, this);
      if (m.dead) this.meteors.splice(i, 1);
    }

    // Update Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt, this);

      if (e.reachedEnd) {
        this.lives--;
        sound.hit();
        this.enemies.splice(i, 1);

        if (this.lives <= 0) {
          this.lives = 0;
          this.isGameOver = true;
          sound.defeat();
          if (this.onStateChange) this.onStateChange();
          return;
        }
        if (this.onStateChange) this.onStateChange();
      } else if (e.dead) {
        this.gold += e.reward;
        sound.coin();
        this.addFloatingText(e.x, e.y - 12, `+${e.reward}🪙`, '#facc15', 13);
        this.enemies.splice(i, 1);
        if (this.onStateChange) this.onStateChange();
      }
    }

    // Wave Complete or Victory Check
    if (this.waveInProgress && this.waveSpawnQueue.length === 0 && this.enemies.length === 0) {
      this.waveInProgress = false;
      const waveReward = this.currentStage.waves[this.currentWave - 1]?.goldReward || 80;
      this.gold += waveReward;
      sound.horn();
      this.addFloatingText(480, 200, `波次清空！獎勵 +${waveReward}🪙`, '#38bdf8', 16);
      this.addCombatLog({
        text: `✨ 第 ${this.currentWave} 波敵軍全數殲滅！獲贈波次賞金 +${waveReward} 🪙！`,
        type: 'spell',
      });

      if (this.currentWave >= this.maxWaves) {
        this.isVictory = true;
        sound.victory();
      }
      if (this.onStateChange) this.onStateChange();
    }

    // Update Particles
    if (this.particles.length > 120) {
      this.particles.splice(0, this.particles.length - 120);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.update(dt);
      if (pt.dead) this.particles.splice(i, 1);
    }

    // Update Decals
    if (this.decals.length > 40) {
      this.decals.splice(0, this.decals.length - 40);
    }
    for (let i = this.decals.length - 1; i >= 0; i--) {
      const d = this.decals[i];
      d.life -= dt;
      if (d.life <= 0) this.decals.splice(i, 1);
    }

    // Update Floating Texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt * 1.2;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  // ----------------------------------------------------
  // RENDER ENGINE
  // ----------------------------------------------------
  public render() {
    const ctx = this.ctx;
    ctx.save();

    // Screen Shake
    if (this.screenShakeIntensity > 0) {
      const ox = (Math.random() - 0.5) * this.screenShakeIntensity;
      const oy = (Math.random() - 0.5) * this.screenShakeIntensity;
      ctx.translate(ox, oy);
    }

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 1. Terrain & Path Background
    this.drawTerrain();

    // 2. Decals (Scorch marks, craters)
    this.drawDecals();

    // 3. Tower Plots & Towers
    this.drawPlotsAndTowers();

    // 4. Ground Soldiers & Hero
    for (const s of this.soldiers) {
      try {
        s.draw(ctx);
      } catch {}
    }
    if (this.hero) {
      try {
        this.hero.draw(ctx, this.isHeroSelected);
      } catch {}
    }

    // 5. Enemies
    for (const e of this.enemies) {
      try {
        e.draw(ctx);
      } catch {}
    }

    // 6. Projectiles
    for (const p of this.projectiles) {
      try {
        p.draw(ctx);
      } catch {}
    }
    for (const b of this.bombProjectiles) {
      try {
        b.draw(ctx);
      } catch {}
    }
    for (const m of this.meteors) {
      try {
        m.draw(ctx);
      } catch {}
    }

    // 7. Visual Particles
    for (const pt of this.particles) {
      try {
        pt.draw(ctx);
      } catch {}
    }

    // 8. Spell Targeting Cursor Overlay
    this.drawSpellTargetingOverlay();

    // 9. Floating Combat Text
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
      ctx.fillStyle = ft.color;
      ctx.font = `bold ${Math.max(8, ft.size || 13)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 4;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawTerrain() {
    this.ctx.drawImage(this.terrainCanvas, 0, 0);
  }

  private renderTerrainToCache() {
    this.terrainCanvas.width = CANVAS_WIDTH;
    this.terrainCanvas.height = CANVAS_HEIGHT;
    const ctx = this.terrainCanvas.getContext('2d');
    if (!ctx) return;

    const theme = this.currentStage.theme;

    // Grass / Ground base
    if (theme === 'forest') {
      ctx.fillStyle = '#4f772d';
    } else if (theme === 'mountain') {
      ctx.fillStyle = '#475569';
    } else {
      // volcano
      ctx.fillStyle = '#221513';
    }
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle terrain texture patches
    ctx.fillStyle =
      theme === 'forest'
        ? 'rgba(40, 75, 20, 0.35)'
        : theme === 'mountain'
        ? 'rgba(30, 41, 59, 0.35)'
        : 'rgba(69, 26, 3, 0.35)';
    for (let x = 25; x < CANVAS_WIDTH; x += 75) {
      for (let y = 25; y < CANVAS_HEIGHT; y += 70) {
        ctx.beginPath();
        ctx.arc(x + (y % 50 === 0 ? 15 : -10), y, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Road Paths with detailed cobblestone, moss and roadside vegetation
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const path of this.currentStage.paths) {
      if (!path || path.length < 2) continue;

      // Path Outer Earth Embankment
      ctx.strokeStyle = theme === 'volcano' ? '#331206' : theme === 'mountain' ? '#1e293b' : '#332014';
      ctx.lineWidth = 56;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke();

      // Cobblestone Bedding Foundation
      ctx.strokeStyle = theme === 'volcano' ? '#7c2d12' : theme === 'mountain' ? '#64748b' : '#a38458';
      ctx.lineWidth = 44;
      ctx.stroke();

      // Smooth stone walkway
      ctx.strokeStyle = theme === 'volcano' ? '#9a3412' : theme === 'mountain' ? '#94a3b8' : '#cdb287';
      ctx.lineWidth = 32;
      ctx.stroke();

      // Handcrafted stone slabs, pebbles, moss and wildflowers along path
      for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i + 1];
        const segDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        if (segDist < 2) continue;

        const steps = Math.max(2, Math.floor(segDist / 14));
        const nx = -(p2.y - p1.y) / segDist;
        const ny = (p2.x - p1.x) / segDist;

        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = p1.x + (p2.x - p1.x) * t;
          const cy = p1.y + (p2.y - p1.y) * t;

          // Paved Cobblestone slabs
          const stoneOffsets = [-10, 0, 10];
          const stoneColors =
            theme === 'volcano'
              ? ['#7c2d12', '#9a3412', '#b43b12', '#581c0c']
              : theme === 'mountain'
              ? ['#64748b', '#475569', '#94a3b8', '#334155']
              : ['#dfc498', '#ceb082', '#be9f70', '#aa8f63'];

          stoneOffsets.forEach((offset, idx) => {
            const sx = cx + nx * offset + ((s + idx) % 2 === 0 ? 2 : -2);
            const sy = cy + ny * offset + ((s + idx) % 3 === 0 ? -1 : 1);
            const col = stoneColors[(s + idx * 2) % stoneColors.length];

            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(sx, sy, 5.5, 3.8, (s * 0.4) % Math.PI, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          });

          // Moss & Lichen (青苔紋理) along road edge
          if ((s + i) % 2 === 0 && theme !== 'volcano') {
            const mossOffset = (s % 2 === 0 ? 1 : -1) * (15 + ((s * 3) % 4));
            const mx = cx + nx * mossOffset;
            const my = cy + ny * mossOffset;
            ctx.fillStyle = s % 2 === 0 ? 'rgba(34, 197, 94, 0.45)' : 'rgba(21, 128, 61, 0.4)';
            ctx.beginPath();
            ctx.arc(mx, my, 3.5 + ((s * 5) % 4), 0, Math.PI * 2);
            ctx.fill();
          }

          // Wildflowers & roadside vegetation (小野花: 雛菊、紅罌粟、矢車菊)
          if ((s + i * 2) % 5 === 0 && theme === 'forest') {
            const flowerOffset = (s % 2 === 0 ? 1 : -1) * (20 + ((s * 2) % 6));
            const fx = cx + nx * flowerOffset;
            const fy = cy + ny * flowerOffset;
            const flowerCol = s % 3 === 0 ? '#ef4444' : s % 3 === 1 ? '#facc15' : '#60a5fa';

            // Petals
            ctx.fillStyle = flowerCol;
            ctx.beginPath();
            ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(fx, fy, 1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Worn carriage tracks (車轍磨損線)
      ctx.strokeStyle =
        theme === 'volcano'
          ? 'rgba(154, 52, 18, 0.45)'
          : theme === 'mountain'
          ? 'rgba(51, 65, 85, 0.35)'
          : 'rgba(113, 83, 53, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Scenery Trees & Rocks
    for (const t of this.currentStage.scenery.trees) {
      // Tree Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.beginPath();
      ctx.ellipse(t.x, t.y + 12, 15, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(t.x - 3, t.y, 6, 12);

      // Leaves with layers
      ctx.fillStyle = '#1e3a1b';
      ctx.beginPath();
      ctx.arc(t.x, t.y - 6, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d5a27';
      ctx.beginPath();
      ctx.arc(t.x, t.y - 7, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a7d34';
      ctx.beginPath();
      ctx.arc(t.x - 3, t.y - 9, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const r of this.currentStage.scenery.rocks) {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, 14, 9, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.ellipse(r.x - 2, r.y - 2, 9, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Little moss patch on rock
      if (theme !== 'volcano') {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.4)';
        ctx.beginPath();
        ctx.arc(r.x + 3, r.y + 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Roadside Directional Signpost at Entrance
    const startPt = this.currentStage.paths[0][0];
    const postX = Math.max(30, startPt.x + 50);
    const postY = startPt.y - 30;
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(postX - 2, postY, 4, 16);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(postX - 8, postY - 6, 18, 9);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('➡', postX + 1, postY + 1);

    // Destination Castle / Gate Marker
    for (const path of this.currentStage.paths) {
      const endPt = path[path.length - 1];
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(endPt.x - 22, endPt.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('王城', endPt.x - 22, endPt.y + 4);
    }
  }

  private drawDecals() {
    const ctx = this.ctx;
    for (const d of this.decals) {
      ctx.save();
      const alpha = d.maxLife > 0 ? Math.max(0, Math.min(1, d.life / d.maxLife)) : 0;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.7));
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(d.x, d.y, Math.max(0.1, d.radius), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawPlotsAndTowers() {
    const ctx = this.ctx;
    for (const plot of this.plots) {
      if (!plot.tower) {
        const isHovered = this.selectedPlot === plot;
        ctx.fillStyle = isHovered ? '#78716c' : '#44403c';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(plot.x, plot.y, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', plot.x, plot.y);
      } else {
        const isSel = this.selectedTower === plot.tower;
        plot.tower.draw(ctx, isSel);
      }
    }
  }

  private drawSpellTargetingOverlay() {
    if (!this.activeSpellMode) return;
    const ctx = this.ctx;
    ctx.save();

    // Pulse wave
    const pulse = Math.sin(performance.now() * 0.006) * 4;
    const radius = this.activeSpellMode === 'meteor' ? 100 : this.activeSpellMode === 'reinforce' ? 50 : 70;

    ctx.strokeStyle = this.activeSpellMode === 'meteor' ? '#ef4444' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);

    // Hint banner at top
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(CANVAS_WIDTH / 2 - 160, 16, 320, 34);
    ctx.strokeStyle = '#d97706';
    ctx.strokeRect(CANVAS_WIDTH / 2 - 160, 16, 320, 34);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.activeSpellMode === 'meteor'
        ? '☄️ 點擊任意地面降下毀滅火雨！(ESC 取消)'
        : this.activeSpellMode === 'reinforce'
        ? '⚔️ 點擊道路派遣援軍！(ESC 取消)'
        : '🚩 點擊重設士兵防守集結點！(ESC 取消)',
      CANVAS_WIDTH / 2,
      38
    );

    ctx.restore();
  }

  // ----------------------------------------------------
  // INTERACTION HANDLERS
  // ----------------------------------------------------
  public handleCanvasClick(mx: number, my: number) {
    // 1. If currently in a spell or rally targeting mode
    if (this.activeSpellMode) {
      if (this.activeSpellMode === 'reinforce') {
        this.castReinforce(mx, my);
      } else if (this.activeSpellMode === 'meteor') {
        this.castMeteor(mx, my);
      } else if (this.activeSpellMode === 'rally' && this.rallyTower) {
        this.rallyTower.setRallyPoint({ x: mx, y: my });
        this.cancelSpellMode();
      }
      return;
    }

    // 2. Check if hero was clicked
    if (this.hero && !this.hero.dead && dist({ x: mx, y: my }, this.hero) <= 22) {
      this.isHeroSelected = !this.isHeroSelected;
      this.selectedPlot = null;
      this.selectedTower = null;
      sound.soldierReady();
      if (this.onStateChange) this.onStateChange();
      return;
    }

    // If hero was selected, clicking ground commands hero to move!
    if (this.isHeroSelected && this.hero && !this.hero.dead) {
      this.hero.moveTo(mx, my);
      this.isHeroSelected = false;
      this.addFloatingText(mx, my - 15, '前往此處！', '#38bdf8', 12);
      if (this.onStateChange) this.onStateChange();
      return;
    }

    // 3. Check if clicked a plot / tower
    let clickedPlot: Plot | null = null;
    for (const plot of this.plots) {
      if (dist({ x: mx, y: my }, plot) <= 26) {
        clickedPlot = plot;
        break;
      }
    }

    if (clickedPlot) {
      if (!clickedPlot.tower) {
        // Open build menu
        this.selectedPlot = clickedPlot;
        this.selectedTower = null;
        this.isHeroSelected = false;
      } else {
        // Inspect tower
        this.selectedTower = clickedPlot.tower;
        this.selectedPlot = null;
        this.isHeroSelected = false;
      }
    } else {
      // Clicked ground empty area: deselect
      this.selectedPlot = null;
      this.selectedTower = null;
      this.isHeroSelected = false;
    }

    if (this.onStateChange) this.onStateChange();
  }
}
