import { DamageSource, DamageType, EliteModifier, EnemyStats, EnemyType, Point, TowerCategory, TowerLevelConfig } from './types';
import { ENEMY_DATABASE, TOWER_CONFIGS, HERO_CONFIG } from './constants';
import { sound } from './sound';

// Helper for distance
export function dist(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// ----------------------------------------------------
// ENEMY ENTITY
// ----------------------------------------------------
export class Enemy {
  public id: number;
  public type: EnemyType;
  public stats: EnemyStats;
  public x: number;
  public y: number;
  public path: Point[];
  public pathIndex: number = 0;
  public distanceTravelled: number = 0;
  public waveNumber: number;

  public hp: number;
  public maxHp: number;
  public speed: number;
  public baseSpeed: number;
  public dmg: number;
  public armor: number;
  public magicResist: number;
  public reward: number;
  public isFlying: boolean;
  public size: number;
  public color: string;

  public elite: EliteModifier = 'none';
  public eliteTitle: string = '';

  public isBlocked: boolean = false;
  public blockedBy: Soldier | Hero | null = null;
  public dead: boolean = false;
  public reachedEnd: boolean = false;

  // Status effects
  public slowTimer: number = 0;
  public slowFactor: number = 1.0;
  public poisonTimer: number = 0;
  public poisonDps: number = 0;
  public poisonTickTimer: number = 0;
  public hitFlashTimer: number = 0;

  // Boss abilities
  public bossStompTimer: number = 0;
  public animFrame: number = 0;

  constructor(id: number, type: EnemyType, path: Point[], waveNumber: number = 1) {
    this.id = id;
    this.type = type;
    this.stats = ENEMY_DATABASE[type];
    this.path = path;
    this.x = path[0]?.x ?? 0;
    this.y = path[0]?.y ?? 0;
    this.waveNumber = waveNumber;

    // Wave tier scaling: 9% HP increase and 5% damage per wave above wave 1
    const waveHpScale = 1 + Math.max(0, waveNumber - 1) * 0.09;
    const waveDmgScale = 1 + Math.max(0, waveNumber - 1) * 0.05;

    let baseHp = Math.round(this.stats.hp * waveHpScale);
    let baseDmg = Math.round(this.stats.dmg * waveDmgScale);
    let baseSpeed = this.stats.speed;
    let baseArmor = this.stats.armor;
    let baseReward = Math.round(this.stats.reward * (1 + (waveNumber - 1) * 0.08));
    let baseSize = this.stats.size;

    // Elite Mutation Roll (from Wave 2 onwards, non-boss only)
    if (type !== 'boss_juggernaut' && waveNumber >= 2) {
      const eliteChance = Math.min(0.38, 0.12 + (waveNumber - 2) * 0.05);
      if (Math.random() < eliteChance) {
        const modifiers: EliteModifier[] = ['ironclad', 'swift', 'frenzy', 'giant'];
        this.elite = modifiers[Math.floor(Math.random() * modifiers.length)];

        if (this.elite === 'ironclad') {
          this.eliteTitle = '【鐵壁】';
          baseArmor = Math.min(0.85, baseArmor + 0.25);
          baseHp = Math.round(baseHp * 1.3);
          baseReward = Math.round(baseReward * 1.6);
        } else if (this.elite === 'swift') {
          this.eliteTitle = '【極速】';
          baseSpeed = Math.round(baseSpeed * 1.35);
          baseReward = Math.round(baseReward * 1.5);
        } else if (this.elite === 'frenzy') {
          this.eliteTitle = '【狂暴】';
          baseDmg = Math.round(baseDmg * 1.6);
          baseReward = Math.round(baseReward * 1.6);
        } else if (this.elite === 'giant') {
          this.eliteTitle = '【泰坦】';
          baseHp = Math.round(baseHp * 1.8);
          baseSize = Math.round(baseSize * 1.3);
          baseReward = Math.round(baseReward * 2.0);
        }
      }
    }

    this.maxHp = baseHp;
    this.hp = this.maxHp;
    this.baseSpeed = baseSpeed;
    this.speed = this.baseSpeed;
    this.dmg = baseDmg;
    this.armor = baseArmor;
    this.magicResist = this.stats.magicResist;
    this.reward = baseReward;
    this.isFlying = !!this.stats.isFlying;
    this.size = baseSize;
    this.color = this.stats.color;
  }

  public takeDamage(rawAmount: number, type: DamageType, game: any, source: DamageSource = 'ARCHER'): number {
    let finalDmg = rawAmount;
    if (type === 'physical') {
      finalDmg = Math.max(1, Math.round(rawAmount * (1 - this.armor)));
    } else if (type === 'magic') {
      finalDmg = Math.max(1, Math.round(rawAmount * (1 - this.magicResist)));
    } // 'true' damage deals full raw amount

    this.hp -= finalDmg;
    this.hitFlashTimer = 0.16;

    // Floating combat text
    const textCol = type === 'magic' ? '#c084fc' : type === 'true' ? '#f59e0b' : '#ef4444';
    game.addFloatingText(this.x, this.y - 12, `-${finalDmg}`, textCol, 12);

    const wasKilled = this.hp <= 0 && !this.dead;

    // Record damage and kill statistics in GameEngine
    if (game && typeof game.recordDamage === 'function') {
      game.recordDamage(source, finalDmg, wasKilled);
    }

    if (wasKilled) {
      this.dead = true;
      sound.enemyDeath(this.type === 'boss_juggernaut');
      if (this.blockedBy) {
        if ('engagedEnemy' in this.blockedBy && this.blockedBy.engagedEnemy === this) {
          this.blockedBy.isEngaged = false;
          this.blockedBy.engagedEnemy = null;
        } else if ('engagedEnemies' in this.blockedBy) {
          this.blockedBy.engagedEnemies = this.blockedBy.engagedEnemies.filter((e: any) => e !== this);
        }
        this.blockedBy = null;
      }
    }
    return finalDmg;
  }

  public applyPoison(duration: number, dps: number) {
    this.poisonTimer = Math.max(this.poisonTimer, duration);
    this.poisonDps = dps;
    this.slowTimer = Math.max(this.slowTimer, duration);
    this.slowFactor = 0.7; // 30% slow
  }

  public update(dt: number, game: any) {
    if (this.dead) return;

    this.animFrame += dt * 6;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    }

    // Health regen (Troll Chief)
    if (this.stats.regenRate && this.hp < this.maxHp && this.hp > 0) {
      this.hp = Math.min(this.maxHp, this.hp + this.stats.regenRate * dt);
    }

    // Status: Poison (ticks every 0.5s with damage instead of flooding 60 frames/sec)
    if (this.poisonTimer > 0) {
      this.poisonTimer -= dt;
      this.poisonTickTimer = (this.poisonTickTimer || 0) + dt;
      if (this.poisonTickTimer >= 0.5) {
        this.poisonTickTimer = 0;
        this.takeDamage(this.poisonDps * 0.5, 'true', game);
      }
      if (Math.random() < 0.15) {
        game.particles.push(new VisualParticle(this.x, this.y, '#22c55e', 0.4, 4));
      }
    }

    // Status: Slow
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      this.speed = this.baseSpeed * this.slowFactor;
    } else {
      this.speed = this.baseSpeed;
    }

    // Boss special: Ground Stomp
    if (this.type === 'boss_juggernaut') {
      this.bossStompTimer += dt;
      if (this.bossStompTimer >= 5.0) {
        this.bossStompTimer = 0;
        sound.bomb();
        game.triggerScreenShake(8);
        game.addFloatingText(this.x, this.y - 25, '毀滅踏擊！', '#f97316', 15);
        // Damage nearby ground soldiers and hero
        for (const s of game.soldiers) {
          if (!s.dead && dist(s, this) <= 90) {
            s.takeDamage(45, game);
          }
        }
        if (game.hero && dist(game.hero, this) <= 90) {
          game.hero.takeDamage(55, game);
        }
        for (let i = 0; i < 20; i++) {
          game.particles.push(new VisualParticle(this.x, this.y, '#f59e0b', 0.6, 6));
        }
      }
    }

    // If blocked in melee combat, stop movement completely!
    if (this.isBlocked) {
      return;
    }

    // Path movement
    const target = this.path[this.pathIndex + 1];
    if (!target) {
      this.reachedEnd = true;
      return;
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const d = Math.hypot(dx, dy);
    const step = this.speed * dt;

    if (d <= step || d < 0.001) {
      this.x = target.x;
      this.y = target.y;
      this.pathIndex++;
      if (this.pathIndex >= this.path.length - 1) {
        this.reachedEnd = true;
      }
    } else {
      this.x += (dx / d) * step;
      this.y += (dy / d) * step;
      this.distanceTravelled += step;
    }
  }

  public draw(ctx: CanvasRenderingContext2D) {
    if (this.dead) return;

    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    const shadowY = this.isFlying ? this.y + 16 : this.y + this.size * 0.6;
    ctx.beginPath();
    ctx.ellipse(this.x, shadowY, Math.max(1, this.size * 0.9), Math.max(1, this.size * 0.45), 0, 0, Math.PI * 2);
    ctx.fill();

    // Body wobble
    const wobbleY = Math.sin(this.animFrame) * 2;
    const renderY = this.y + (this.isFlying ? -12 + wobbleY : wobbleY);

    // Hit reaction shake & white highlight calculation
    const isHit = this.hitFlashTimer > 0;
    const hitShakeX = isHit ? (Math.random() - 0.5) * 5 : 0;
    const hitShakeY = isHit ? (Math.random() - 0.5) * 5 : 0;
    const drawX = this.x + hitShakeX;
    const drawY = renderY + hitShakeY;

    // If poisoned, green overlay glow
    if (this.poisonTimer > 0) {
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = 8;
    }

    // Flying wings animation for Gargoyle (guarantee positive radii)
    if (this.isFlying) {
      ctx.fillStyle = '#6b21a8';
      const wingRadiusY = Math.max(1, 5 + Math.sin(this.animFrame * 2) * 3.5);
      ctx.beginPath();
      ctx.ellipse(drawX - 10, drawY - 4, 10, wingRadiusY, -0.4, 0, Math.PI * 2);
      ctx.ellipse(drawX + 10, drawY - 4, 10, wingRadiusY, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main Enemy Body
    // Elite Aura Glow
    if (this.elite !== 'none') {
      const auraPulse = Math.sin(this.animFrame * 1.5) * 3;
      ctx.strokeStyle = this.elite === 'frenzy' ? '#ef4444' : this.elite === 'ironclad' ? '#38bdf8' : this.elite === 'swift' ? '#a855f7' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(drawX, drawY, Math.max(1, this.size + 4 + auraPulse), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(drawX, drawY, Math.max(1, this.size), 0, Math.PI * 2);
    ctx.fill();

    // Damage Hit Flash: brief glowing white highlight stroke around sprite
    if (isHit) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(drawX, drawY, Math.max(1, this.size + 1.2), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = '#1e1b18';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Armor Plate Icon
    if (this.armor > 0) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(drawX - 4, drawY - 4, 8, 8);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(drawX - 4, drawY - 4, 8, 8);
    }

    // Magic Resist Glyph
    if (this.magicResist > 0.2) {
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(drawX - 5, drawY - 5, 10, 10);
    }

    // Health Bar with shake and low-HP red flashing animation
    const hpRatio = Math.max(0, Math.min(1, this.hp / (this.maxHp || 1)));
    const isLowHp = hpRatio <= 0.2 && hpRatio > 0;

    // Health bar shake animation (shakes when damaged or in critical condition)
    let barShakeX = 0;
    let barShakeY = 0;
    if (isHit || isLowHp) {
      const shakeFreq = isLowHp ? 0.035 : 0.055;
      barShakeX = Math.sin(performance.now() * shakeFreq) * (isLowHp ? 2.8 : 1.8);
      barShakeY = Math.cos(performance.now() * (shakeFreq * 1.3)) * (isLowHp ? 1.5 : 1.0);
    }

    const barWidth = Math.max(26, this.size * 2);
    const barHeight = 4;
    const barX = (drawX + barShakeX) - barWidth / 2;
    const barY = (drawY + barShakeY) - this.size - 8;

    // Flash red when HP is under 20%
    const isFlashingRed = isLowHp && (Math.floor(performance.now() / 140) % 2 === 0);

    ctx.fillStyle = isFlashingRed ? 'rgba(239, 68, 68, 0.95)' : 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);

    if (isFlashingRed) {
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);
    }

    ctx.fillStyle = isFlashingRed
      ? '#ef4444'
      : hpRatio > 0.5
      ? '#22c55e'
      : hpRatio > 0.25
      ? '#eab308'
      : '#ef4444';
    ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);

    // Boss Name / Crown or Elite Title
    if (this.type === 'boss_juggernaut') {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👑 滅絕者首領', drawX, barY - 6);
    } else if (this.elite !== 'none') {
      ctx.fillStyle = this.elite === 'frenzy' ? '#f87171' : this.elite === 'ironclad' ? '#7dd3fc' : this.elite === 'swift' ? '#c084fc' : '#fbbf24';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${this.eliteTitle}${this.stats.name}`, drawX, barY - 5);
    }

    ctx.restore();
  }
}

// ----------------------------------------------------
// SOLDIER ENTITY (Barracks troops & Reinforcements)
// ----------------------------------------------------
export class Soldier {
  public x: number;
  public y: number;
  public baseX: number;
  public baseY: number;
  public maxHp: number;
  public hp: number;
  public dmg: number;
  public armor: number = 0.15;

  public homeTower: any | null = null;
  public isReinforce: boolean = false;
  public duration: number = 0;
  public level: number = 1;

  public dead: boolean = false;
  public respawning: boolean = false;
  public isEngaged: boolean = false;
  public engagedEnemy: Enemy | null = null;
  public attackTimer: number = 0;
  public animFrame: number = 0;

  constructor(x: number, y: number, options: {
    hp: number;
    dmg: number;
    armor?: number;
    homeTower?: any;
    isReinforce?: boolean;
    duration?: number;
    level?: number;
  }) {
    this.x = x;
    this.y = y;
    this.baseX = x;
    this.baseY = y;
    this.maxHp = options.hp;
    this.hp = this.maxHp;
    this.dmg = options.dmg;
    this.armor = options.armor || 0.15;
    this.homeTower = options.homeTower || null;
    this.isReinforce = options.isReinforce || false;
    this.duration = options.duration || 0;
    this.level = options.level || 1;
  }

  public setRallyPoint(x: number, y: number, offsetIndex: number) {
    const offsets = [
      { x: -12, y: -6 },
      { x: 12, y: -6 },
      { x: 0, y: 10 },
    ];
    const off = offsets[offsetIndex % offsets.length];
    this.baseX = x + off.x;
    this.baseY = y + off.y;
    // Disengage current enemy so soldier relocates
    if (this.engagedEnemy) {
      this.engagedEnemy.isBlocked = false;
      this.engagedEnemy.blockedBy = null;
      this.engagedEnemy = null;
      this.isEngaged = false;
    }
  }

  public takeDamage(amount: number, game: any) {
    const final = Math.max(1, Math.round(amount * (1 - this.armor)));
    this.hp -= final;
    game.addFloatingText(this.x, this.y - 10, `-${final}`, '#fca5a5', 10);

    if (this.hp <= 0) {
      this.dead = true;
      if (this.engagedEnemy) {
        this.engagedEnemy.isBlocked = false;
        this.engagedEnemy.blockedBy = null;
        this.engagedEnemy = null;
        this.isEngaged = false;
      }
    }
  }

  public update(dt: number, game: any) {
    if (this.dead) return;

    this.animFrame += dt * 5;

    // Reinforcements have a countdown timer
    if (this.isReinforce) {
      this.duration -= dt;
      if (this.duration <= 0) {
        this.dead = true;
        if (this.engagedEnemy) {
          this.engagedEnemy.isBlocked = false;
          this.engagedEnemy.blockedBy = null;
        }
        return;
      }
    }

    // Check if engaged enemy died or left
    if (this.engagedEnemy && (this.engagedEnemy.dead || !game.enemies.includes(this.engagedEnemy))) {
      this.isEngaged = false;
      this.engagedEnemy = null;
    }

    if (!this.isEngaged) {
      // March towards designated rally point
      const dx = this.baseX - this.x;
      const dy = this.baseY - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        this.x += (dx / d) * Math.min(d, 80 * dt);
        this.y += (dy / d) * Math.min(d, 80 * dt);
      }

      // Look for unblocked ground enemies in proximity to intercept
      for (const enemy of game.enemies) {
        if (!enemy.dead && !enemy.isFlying && !enemy.isBlocked && dist(this, enemy) <= 32) {
          enemy.isBlocked = true;
          enemy.blockedBy = this;
          this.isEngaged = true;
          this.engagedEnemy = enemy;
          // Step close to enemy
          this.x = (this.x + enemy.x) / 2;
          this.y = (this.y + enemy.y) / 2;
          break;
        }
      }
    } else if (this.engagedEnemy) {
      // Melee combat round
      this.attackTimer += dt;
      if (this.attackTimer >= 0.9) {
        this.attackTimer = 0;
        sound.sword();
        const currentEnemy = this.engagedEnemy;
        if (!currentEnemy || currentEnemy.dead) {
          this.isEngaged = false;
          this.engagedEnemy = null;
          return;
        }

        // Holy Paladin (Level 4 Barracks) bonus
        if (this.level >= 4 && Math.random() < 0.3) {
          currentEnemy.takeDamage(this.dmg * 2, 'true', game, 'BARRACKS');
          game.addFloatingText(this.x, this.y - 18, '聖光斬！', '#fbbf24', 12);
        } else {
          currentEnemy.takeDamage(this.dmg, 'physical', game, 'BARRACKS');
        }

        // Enemy attacks back (verify enemy is still valid, engaged and alive!)
        if (this.engagedEnemy && !this.engagedEnemy.dead) {
          this.takeDamage(this.engagedEnemy.dmg, game);
        }
      }
    }
  }

  public draw(ctx: CanvasRenderingContext2D) {
    if (this.dead) return;

    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 7, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    const color = this.isReinforce ? '#38bdf8' : this.level >= 4 ? '#eab308' : this.level >= 3 ? '#94a3b8' : '#16a34a';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Shield
    ctx.fillStyle = this.level >= 3 ? '#f1f5f9' : '#94a3b8';
    ctx.fillRect(this.x + 3, this.y - 3, 5, 7);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(this.x + 3, this.y - 3, 5, 7);

    // Health Bar
    if (this.hp < this.maxHp) {
      const barW = 16;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(this.x - 8, this.y - 13, barW, 3);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(this.x - 8, this.y - 13, (Math.max(0, this.hp) / this.maxHp) * barW, 3);
    }

    ctx.restore();
  }
}

// ----------------------------------------------------
// HERO ENTITY (Sir Gerald Lightseeker)
// ----------------------------------------------------
export class Hero {
  public x: number;
  public y: number;
  public targetX: number;
  public targetY: number;
  public maxHp: number = HERO_CONFIG.maxHp;
  public hp: number = HERO_CONFIG.maxHp;
  public speed: number = HERO_CONFIG.speed;
  public armor: number = HERO_CONFIG.armor;
  public dmgMin: number = HERO_CONFIG.dmgMin;
  public dmgMax: number = HERO_CONFIG.dmgMax;

  public engagedEnemies: Enemy[] = [];
  public attackTimer: number = 0;
  public outOfCombatTimer: number = 0;
  public skillCooldownTimer: number = 0;
  public maxSkillCooldown: number = HERO_CONFIG.skillCooldown;
  public dead: boolean = false;
  public respawnTimer: number = 0;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
  }

  public moveTo(x: number, y: number) {
    this.targetX = x;
    this.targetY = y;
    // Disengage enemies when ordered to retreat/relocate
    for (const e of this.engagedEnemies) {
      e.isBlocked = false;
      e.blockedBy = null;
    }
    this.engagedEnemies = [];
    sound.soldierReady();
  }

  public takeDamage(amount: number, game: any) {
    const final = Math.max(1, Math.round(amount * (1 - this.armor)));
    this.hp -= final;
    this.outOfCombatTimer = 0;
    game.addFloatingText(this.x, this.y - 14, `-${final}`, '#f87171', 12);

    if (this.hp <= 0 && !this.dead) {
      this.dead = true;
      this.respawnTimer = 15; // 15s hero respawn
      for (const e of this.engagedEnemies) {
        e.isBlocked = false;
        e.blockedBy = null;
      }
      this.engagedEnemies = [];
      game.addFloatingText(this.x, this.y - 20, '英雄陣亡！重整中...', '#ef4444', 14);
    }
  }

  public castSkill(game: any): boolean {
    if (this.dead || this.skillCooldownTimer > 0) return false;
    this.skillCooldownTimer = this.maxSkillCooldown;

    sound.heroSkill();
    game.triggerScreenShake(4);
    game.addFloatingText(this.x, this.y - 25, '聖光審判斬！', '#fbbf24', 16);

    // Radiant Shockwave deals 150 true damage to all nearby enemies in 110px radius
    for (const e of game.enemies) {
      if (dist(this, e) <= 110) {
        e.takeDamage(150, 'true', game, 'HERO');
      }
    }

    // Visual holy ring
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      const vx = Math.cos(angle) * 120;
      const vy = Math.sin(angle) * 120;
      game.particles.push(new VisualParticle(this.x, this.y, '#fef08a', 0.5, 6, vx, vy));
    }
    return true;
  }

  public update(dt: number, game: any) {
    if (this.dead) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.dead = false;
        this.hp = this.maxHp;
        sound.soldierReady();
        game.addFloatingText(this.x, this.y - 20, '英雄重返戰場！', '#38bdf8', 14);
      }
      return;
    }

    if (this.skillCooldownTimer > 0) {
      this.skillCooldownTimer = Math.max(0, this.skillCooldownTimer - dt);
    }

    // Health regeneration when out of combat for 4s
    this.outOfCombatTimer += dt;
    if (this.outOfCombatTimer > 4 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + 25 * dt);
    }

    // Remove dead engaged enemies
    this.engagedEnemies = this.engagedEnemies.filter((e) => !e.dead && game.enemies.includes(e));

    // Movement towards destination
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const d = Math.hypot(dx, dy);
    if (d > 4) {
      const step = this.speed * dt;
      this.x += (dx / d) * Math.min(d, step);
      this.y += (dy / d) * Math.min(d, step);
    } else {
      // Look for ground enemies to engage (can block up to 2 enemies!)
      if (this.engagedEnemies.length < 2) {
        for (const e of game.enemies) {
          if (!e.dead && !e.isFlying && !e.isBlocked && dist(this, e) <= 40) {
            e.isBlocked = true;
            e.blockedBy = this;
            this.engagedEnemies.push(e);
            if (this.engagedEnemies.length >= 2) break;
          }
        }
      }
    }

    // Combat against engaged enemies
    if (this.engagedEnemies.length > 0) {
      this.outOfCombatTimer = 0;
      this.attackTimer += dt;
      if (this.attackTimer >= 0.85) {
        this.attackTimer = 0;
        sound.sword();
        // Attack the first engaged enemy
        const target = this.engagedEnemies[0];
        if (target && !target.dead) {
          const dmg = Math.floor(Math.random() * (this.dmgMax - this.dmgMin + 1)) + this.dmgMin;
          target.takeDamage(dmg, 'physical', game, 'HERO');
        }

        // Counterattack from all remaining engaged enemies
        for (const e of [...this.engagedEnemies]) {
          if (e && !e.dead) {
            this.takeDamage(e.dmg, game);
          }
        }
      }
    }
  }

  public draw(ctx: CanvasRenderingContext2D, isSelected: boolean) {
    if (this.dead) return;

    ctx.save();
    // Selection Ring
    if (isSelected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Hero Aura & Shadow
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Golden Knight Cape / Shield
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(this.x + 4, this.y - 4, 6, 9);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1;
    ctx.strokeRect(this.x + 4, this.y - 4, 6, 9);

    // Hero Level Badge / Title
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⭐ 英雄', this.x, this.y - 16);

    // Health Bar
    const barW = 28;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(this.x - barW / 2, this.y - 14, barW, 4);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(this.x - barW / 2, this.y - 14, (this.hp / this.maxHp) * barW, 4);

    ctx.restore();
  }
}

// ----------------------------------------------------
// TOWER ENTITY
// ----------------------------------------------------
export class Tower {
  public x: number;
  public y: number;
  public category: TowerCategory;
  public level: number = 1;
  public cfg: TowerLevelConfig;
  public cooldown: number = 0;
  public soldiers: Soldier[] = [];
  public rallyPoint: Point;

  constructor(x: number, y: number, category: TowerCategory, level: number = 1) {
    this.x = x;
    this.y = y;
    this.category = category;
    this.level = level;
    this.cfg = TOWER_CONFIGS[category].levels[level - 1];
    this.rallyPoint = { x: this.x, y: this.y + 35 };
  }

  public getUpgradeConfig(): TowerLevelConfig | null {
    if (this.level >= 4) return null;
    return TOWER_CONFIGS[this.category].levels[this.level];
  }

  public upgrade(game: any): boolean {
    const nextCfg = this.getUpgradeConfig();
    if (!nextCfg || game.gold < nextCfg.cost) return false;

    game.gold -= nextCfg.cost;
    this.level++;
    this.cfg = nextCfg;
    sound.upgradeTower();
    game.addFloatingText(this.x, this.y - 30, `晉級: ${nextCfg.name} ⭐`, '#f59e0b', 14);

    // Spawn golden upgrade celebration particles
    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2;
      const speed = 40 + Math.random() * 70;
      game.particles.push(
        new VisualParticle(
          this.x,
          this.y - 8,
          i % 2 === 0 ? '#fbbf24' : '#60a5fa',
          0.65,
          5,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed
        )
      );
    }

    if (typeof game.addCombatLog === 'function') {
      game.addCombatLog({
        text: `【防禦塔晉級】${nextCfg.name}（等級 ${this.level}）！攻擊力與射程大幅躍升！`,
        type: 'upgrade',
      });
    }

    // Upgrade soldiers if barracks
    if (this.category === 'BARRACKS') {
      const hp = 80 + (this.level - 1) * 45;
      const dmg = 8 + (this.level - 1) * 8;
      for (const s of this.soldiers) {
        s.maxHp = hp;
        s.hp = hp;
        s.dmg = dmg;
        s.level = this.level;
      }
    }
    return true;
  }

  public getSellRefund(): number {
    let totalInvested = 0;
    for (let i = 0; i < this.level; i++) {
      totalInvested += TOWER_CONFIGS[this.category].levels[i].cost;
    }
    return Math.floor(totalInvested * 0.7);
  }

  public spawnBarracksSquad(game: any) {
    // Find nearest road point as default rally point
    const nearest = game.findNearestRoadPoint(this.x, this.y);
    this.rallyPoint = nearest;

    const hp = 80 + (this.level - 1) * 45;
    const dmg = 8 + (this.level - 1) * 8;
    this.soldiers = [];
    for (let i = 0; i < 3; i++) {
      const s = new Soldier(this.x, this.y, {
        hp,
        dmg,
        homeTower: this,
        level: this.level,
      });
      s.setRallyPoint(this.rallyPoint.x, this.rallyPoint.y, i);
      this.soldiers.push(s);
      game.soldiers.push(s);
    }
  }

  public setRallyPoint(target: Point) {
    this.rallyPoint = { ...target };
    sound.soldierReady();
    for (let i = 0; i < this.soldiers.length; i++) {
      this.soldiers[i].setRallyPoint(target.x, target.y, i);
    }
  }

  public update(dt: number, game: any) {
    if (this.category === 'BARRACKS') {
      // Barracks respawn mechanism
      for (let i = 0; i < this.soldiers.length; i++) {
        const s = this.soldiers[i];
        if (s.dead && !s.respawning) {
          s.respawning = true;
          setTimeout(() => {
            if (!game.towers.includes(this)) return;
            s.dead = false;
            s.respawning = false;
            s.hp = s.maxHp;
            s.x = this.x;
            s.y = this.y;
            s.setRallyPoint(this.rallyPoint.x, this.rallyPoint.y, i);
            if (!game.soldiers.includes(s)) {
              game.soldiers.push(s);
            }
          }, 8000);
        }
      }
      return;
    }

    if (this.cooldown > 0) {
      this.cooldown -= dt;
    }

    if (this.cooldown <= 0) {
      // Target selection: enemy within range that has progressed furthest
      let target: Enemy | null = null;
      let maxDist = -1;

      for (const e of game.enemies) {
        if (e.dead) continue;
        // Ground artillery bombs cannot target flying enemies
        if (this.category === 'BOMB' && e.isFlying) continue;

        const d = dist(this, e);
        if (d <= this.cfg.range) {
          if (e.distanceTravelled > maxDist) {
            maxDist = e.distanceTravelled;
            target = e;
          }
        }
      }

      if (target) {
        this.fire(target, game);
        this.cooldown = this.cfg.fireRate;
      }
    }
  }

  public fire(target: Enemy, game: any) {
    const dmg = Math.floor(Math.random() * (this.cfg.dmgMax - this.cfg.dmgMin + 1)) + this.cfg.dmgMin;

    if (this.category === 'ARCHER') {
      sound.arrow();
      game.projectiles.push(
        new Projectile({
          sx: this.x,
          sy: this.y - 12,
          target,
          type: 'arrow',
          dmg,
          isPoison: this.level === 4,
        })
      );
    } else if (this.category === 'MAGE') {
      sound.magic();
      game.projectiles.push(
        new Projectile({
          sx: this.x,
          sy: this.y - 14,
          target,
          type: 'magic',
          dmg,
          isArcaneDisintegration: this.level === 4,
        })
      );
    } else if (this.category === 'BOMB') {
      sound.arrow(); // launch sound
      game.bombProjectiles.push(
        new BombProjectile({
          sx: this.x,
          sy: this.y - 10,
          tx: target.x,
          ty: target.y,
          dmg,
          splash: this.cfg.splash || 70,
          isCluster: this.level === 4,
        })
      );
    }
  }

  public draw(ctx: CanvasRenderingContext2D, isSelected: boolean) {
    ctx.save();

    // Range Circle when selected
    if (isSelected) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.cfg.range, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rally flag connection line for Barracks
      if (this.category === 'BARRACKS') {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.rallyPoint.x, this.rallyPoint.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw Rally Flag
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(this.rallyPoint.x, this.rallyPoint.y - 16);
        ctx.lineTo(this.rallyPoint.x + 12, this.rallyPoint.y - 11);
        ctx.lineTo(this.rallyPoint.x, this.rallyPoint.y - 6);
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.rallyPoint.x, this.rallyPoint.y);
        ctx.lineTo(this.rallyPoint.x, this.rallyPoint.y - 18);
        ctx.stroke();
      }
    }

    // Base Stone Platform
    ctx.fillStyle = '#3e2d1d';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = this.level >= 4 ? '#f59e0b' : this.level >= 3 ? '#e2e8f0' : '#6d4c41';
    ctx.lineWidth = this.level >= 3 ? 3 : 2;
    ctx.stroke();

    // Crenellations for Level 2+
    if (this.level >= 2) {
      ctx.fillStyle = '#78716c';
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        const cx = this.x + Math.cos(a) * 23;
        const cy = this.y + Math.sin(a) * 23;
        ctx.fillRect(cx - 3, cy - 3, 6, 6);
      }
    }

    // Level 3+ Heraldic Banners
    if (this.level >= 3) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(this.x - 22, this.y - 14, 4, 12);
      ctx.fillRect(this.x + 18, this.y - 14, 4, 12);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(this.x - 22, this.y - 14);
      ctx.lineTo(this.x - 28, this.y - 8);
      ctx.lineTo(this.x - 22, this.y - 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(this.x + 22, this.y - 14);
      ctx.lineTo(this.x + 28, this.y - 8);
      ctx.lineTo(this.x + 22, this.y - 2);
      ctx.fill();
    }

    // Level 4 Legendary Glowing Rune Halo
    if (this.level >= 4) {
      const runeAngle = performance.now() * 0.002;
      ctx.save();
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(this.x, this.y - 6, 26, runeAngle, runeAngle + Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Tower Structure & Color
    const colors: Record<TowerCategory, string[]> = {
      ARCHER: ['#15803d', '#16a34a', '#22c55e', '#059669'],
      MAGE: ['#6b21a8', '#7e22ce', '#9333ea', '#7c3aed'],
      BARRACKS: ['#1e293b', '#334155', '#475569', '#374151'],
      BOMB: ['#991b1b', '#b91c1c', '#dc2626', '#b91c1c'],
    };
    const col = colors[this.category][this.level - 1];

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(this.x, this.y - 6, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = this.level >= 4 ? '#fef08a' : '#f8fafc';
    ctx.lineWidth = this.level >= 4 ? 2.5 : 1.5;
    ctx.stroke();

    // Tower Icon
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const icons: Record<TowerCategory, string> = {
      ARCHER: '🏹',
      MAGE: '🧙',
      BARRACKS: '🛡️',
      BOMB: '💣',
    };
    ctx.fillText(icons[this.category], this.x, this.y - 6);

    // Level Stars / Dots
    for (let i = 0; i < this.level; i++) {
      ctx.fillStyle = '#facc15';
      const offset = (i - (this.level - 1) / 2) * 8;
      ctx.beginPath();
      ctx.arc(this.x + offset, this.y + 16, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

// ----------------------------------------------------
// PROJECTILE ENTITIES
// ----------------------------------------------------
export class Projectile {
  public x: number;
  public y: number;
  public target: Enemy;
  public type: 'arrow' | 'magic';
  public dmg: number;
  public speed: number;
  public dead: boolean = false;
  public isPoison?: boolean;
  public isArcaneDisintegration?: boolean;

  constructor(opt: {
    sx: number;
    sy: number;
    target: Enemy;
    type: 'arrow' | 'magic';
    dmg: number;
    isPoison?: boolean;
    isArcaneDisintegration?: boolean;
  }) {
    this.x = opt.sx;
    this.y = opt.sy;
    this.target = opt.target;
    this.type = opt.type;
    this.dmg = opt.dmg;
    this.speed = opt.type === 'arrow' ? 480 : 360;
    this.isPoison = opt.isPoison;
    this.isArcaneDisintegration = opt.isArcaneDisintegration;
  }

  public update(dt: number, game: any) {
    if (this.target.dead) {
      this.dead = true;
      return;
    }

    const dx = this.target.x - this.x;
    const dy = (this.target.isFlying ? this.target.y - 10 : this.target.y) - this.y;
    const d = Math.hypot(dx, dy);
    const step = this.speed * dt;

    if (d <= step) {
      this.dead = true;
      if (this.type === 'magic') {
        const dmgType: DamageType = this.isArcaneDisintegration ? 'true' : 'magic';
        this.target.takeDamage(this.dmg, dmgType, game, 'MAGE');
        for (let i = 0; i < 6; i++) {
          game.particles.push(new VisualParticle(this.target.x, this.target.y, '#c084fc', 0.25, 3));
        }
      } else {
        this.target.takeDamage(this.dmg, 'physical', game, 'ARCHER');
        if (this.isPoison) {
          this.target.applyPoison(3.0, 15);
        }
      }
    } else {
      this.x += (dx / d) * step;
      this.y += (dy / d) * step;
    }
  }

  public draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    if (this.type === 'arrow') {
      ctx.fillStyle = this.isPoison ? '#4ade80' : '#ffffff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = this.isArcaneDisintegration ? '#f43f5e' : '#a855f7';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export class BombProjectile {
  public sx: number;
  public sy: number;
  public tx: number;
  public ty: number;
  public x: number;
  public y: number;
  public dmg: number;
  public splash: number;
  public isCluster?: boolean;
  public progress: number = 0;
  public speed: number = 1.35;
  public dead: boolean = false;

  constructor(opt: {
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    dmg: number;
    splash: number;
    isCluster?: boolean;
  }) {
    this.sx = opt.sx;
    this.sy = opt.sy;
    this.tx = opt.tx;
    this.ty = opt.ty;
    this.x = opt.sx;
    this.y = opt.sy;
    this.dmg = opt.dmg;
    this.splash = opt.splash;
    this.isCluster = opt.isCluster;
  }

  public update(dt: number, game: any) {
    this.progress += this.speed * dt;
    if (this.progress >= 1) {
      this.dead = true;
      sound.bomb();
      game.triggerScreenShake(5);

      // Splash damage to ground enemies in radius
      for (const e of game.enemies) {
        if (!e.dead && !e.isFlying && dist({ x: this.tx, y: this.ty }, e) <= this.splash) {
          e.takeDamage(this.dmg, 'physical', game, 'BOMB');
        }
      }

      // Explosion decals and particles
      game.decals.push({
        x: this.tx,
        y: this.ty,
        radius: this.splash * 0.7,
        type: 'scorch',
        life: 5.0,
        maxLife: 5.0,
      });

      for (let i = 0; i < 20; i++) {
        game.particles.push(new VisualParticle(this.tx, this.ty, '#ef4444', 0.5, 6));
      }

      // Level 4 Cluster burn
      if (this.isCluster) {
        for (let i = 0; i < 3; i++) {
          const offX = (Math.random() - 0.5) * 50;
          const offY = (Math.random() - 0.5) * 50;
          game.decals.push({
            x: this.tx + offX,
            y: this.ty + offY,
            radius: 25,
            type: 'scorch',
            life: 3.5,
            maxLife: 3.5,
          });
        }
      }
    } else {
      // Parabolic Arc
      this.x = this.sx + (this.tx - this.sx) * this.progress;
      const arc = Math.sin(this.progress * Math.PI) * 85;
      this.y = this.sy + (this.ty - this.sy) * this.progress - arc;
    }
  }

  public draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    // Shadow on ground
    const shadowX = this.sx + (this.tx - this.sx) * this.progress;
    const shadowY = this.sy + (this.ty - this.sy) * this.progress;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(shadowX, shadowY, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cannonball
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }
}

// ----------------------------------------------------
// METEOR STRIKE ANIMATION
// ----------------------------------------------------
export class MeteorStrike {
  public tx: number;
  public ty: number;
  public x: number;
  public y: number;
  public dead: boolean = false;

  constructor(tx: number, ty: number) {
    this.tx = tx;
    this.ty = ty;
    this.x = tx + 130;
    this.y = ty - 280;
  }

  public update(dt: number, game: any) {
    const dx = this.tx - this.x;
    const dy = this.ty - this.y;
    const d = Math.hypot(dx, dy);
    const step = 750 * dt;

    if (d <= step) {
      this.dead = true;
      sound.meteor();
      game.triggerScreenShake(12);

      // Catastrophic area damage: 220 True Damage
      for (const e of game.enemies) {
        if (!e.dead && dist({ x: this.tx, y: this.ty }, e) <= 110) {
          e.takeDamage(220, 'true', game, 'SPELLS');
        }
      }

      // Massive scorch crater
      game.decals.push({
        x: this.tx,
        y: this.ty,
        radius: 65,
        type: 'scenter' as any,
        life: 8.0,
        maxLife: 8.0,
      });

      for (let i = 0; i < 40; i++) {
        game.particles.push(new VisualParticle(this.tx, this.ty, '#ea580c', 0.8, 8));
      }
    } else {
      this.x += (dx / d) * step;
      this.y += (dy / d) * step;
      // Flame trail
      game.particles.push(new VisualParticle(this.x, this.y, '#fbbf24', 0.3, 5));
    }
  }

  public draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ----------------------------------------------------
// VISUAL PARTICLES & DECALS
// ----------------------------------------------------
export class VisualParticle {
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public color: string;
  public life: number;
  public maxLife: number;
  public size: number;
  public dead: boolean = false;

  constructor(x: number, y: number, color: string, life: number = 0.5, size: number = 4, vx?: number, vy?: number) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.size = size;
    this.vx = vx !== undefined ? vx : (Math.random() - 0.5) * 140;
    this.vy = vy !== undefined ? vy : (Math.random() - 0.5) * 140;
  }

  public update(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    if (this.life <= 0) this.dead = true;
  }

  public draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    const alpha = this.maxLife > 0 ? Math.max(0, Math.min(1, this.life / this.maxLife)) : 0;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.max(0.1, this.size * alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
