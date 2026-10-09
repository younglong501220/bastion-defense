export type DamageType = 'physical' | 'magic' | 'true';

export type TowerCategory = 'ARCHER' | 'MAGE' | 'BARRACKS' | 'BOMB';

export interface TowerLevelConfig {
  level: number;
  name: string;
  cost: number;
  range: number;
  fireRate: number; // seconds per attack
  dmgMin: number;
  dmgMax: number;
  splash?: number;
  armorPierce?: number;
  desc: string;
  specialSkillName?: string;
  specialSkillDesc?: string;
}

export interface TowerConfigMap {
  [category: string]: {
    name: string;
    icon: string;
    color: string;
    themeColor: string;
    levels: TowerLevelConfig[];
  };
}

export type EnemyType = 
  | 'goblin' 
  | 'worg' 
  | 'orc' 
  | 'knight' 
  | 'gargoyle' 
  | 'troll' 
  | 'necromancer' 
  | 'boss_juggernaut';

export type EliteModifier = 'none' | 'ironclad' | 'swift' | 'frenzy' | 'giant';

export type DamageSource = 'ARCHER' | 'MAGE' | 'BARRACKS' | 'BOMB' | 'HERO' | 'SPELLS';

export interface DamageRecord {
  totalDamage: number;
  killCount: number;
}

export type DamageStatsMap = Record<DamageSource, DamageRecord>;

export interface CombatLogEntry {
  id: number;
  time: string;
  text: string;
  type: 'wave' | 'elite' | 'upgrade' | 'boss' | 'spell' | 'alert';
}

export interface EnemyStats {
  name: string;
  speed: number;
  hp: number;
  dmg: number;
  armor: number; // 0 to 0.8 (physical reduction)
  magicResist: number; // 0 to 0.8 (magic reduction)
  reward: number;
  color: string;
  size: number;
  isFlying?: boolean;
  desc: string;
  regenRate?: number; // HP/sec
}

export interface Point {
  x: number;
  y: number;
}

export interface Plot {
  id: number;
  x: number;
  y: number;
  tower: any | null; // Tower instance
}

export interface WaveGroup {
  type: EnemyType;
  count: number;
  interval: number; // seconds between spawns
  delay: number; // initial delay in seconds before group starts
  pathIndex?: number; // for multi-lane maps
}

export interface WaveConfig {
  waveNumber: number;
  groups: WaveGroup[];
  goldReward: number;
  tip?: string;
}

export interface StageConfig {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  difficulty: '簡單' | '普通' | '艱難';
  initialGold: number;
  initialLives: number;
  paths: Point[][];
  plots: { id: number; x: number; y: number }[];
  scenery: {
    trees: Point[];
    rocks: Point[];
    decorations?: { x: number; y: number; type: 'ruins' | 'camp' | 'water' | 'crystal' | 'bones' }[];
  };
  waves: WaveConfig[];
  theme: 'forest' | 'mountain' | 'volcano';
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  size?: number;
}

export interface Decal {
  x: number;
  y: number;
  radius: number;
  type: 'scorch' | 'blood' | 'holy' | 'crater';
  life: number;
  maxLife: number;
}
