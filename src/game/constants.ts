export const TILE_SIZE = 40
export const GRID_COLS = 24
export const GRID_ROWS = 16
export const CANVAS_WIDTH = GRID_COLS * TILE_SIZE
export const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE

export type TowerType = 'archer' | 'mage' | 'cannon'
export type EnemyType = 'orc' | 'troll' | 'goblin'
export type ProjectileType = 'arrow' | 'orb' | 'cannonball'

export interface TowerStat {
  cost: number
  damage: number
  rangeTiles: number
  cooldownMs: number
}

export interface EnemyStat {
  health: number
  speed: number
  reward: number
  dodgeChance: number
  regenPerSecond: number
}

export interface WaveEntry {
  type: EnemyType
  count: number
  spawnIntervalMs: number
}

export type WaveDefinition = WaveEntry[]

export const STARTING_GOLD = 150
export const STARTING_LIVES = 20
export const TOTAL_WAVES = 10

/** Refund when removing a tower (half of build cost, rounded down). */
export const TOWER_REMOVE_REFUND_RATIO = 0.5

export const towerRemoveRefundGold = (buildCost: number): number =>
  Math.floor(buildCost * TOWER_REMOVE_REFUND_RATIO)

export const TOWER_STATS: Record<TowerType, TowerStat> = {
  archer: {
    cost: 50,
    damage: 15,
    rangeTiles: 3,
    cooldownMs: 450,
  },
  mage: {
    cost: 100,
    damage: 40,
    rangeTiles: 2,
    cooldownMs: 1200,
  },
  cannon: {
    cost: 150,
    damage: 80,
    rangeTiles: 2.5,
    cooldownMs: 1800,
  },
}

export const ENEMY_STATS: Record<EnemyType, EnemyStat> = {
  orc: {
    health: 80,
    speed: 78,
    reward: 10,
    dodgeChance: 0,
    regenPerSecond: 0,
  },
  troll: {
    health: 250,
    speed: 42,
    reward: 25,
    dodgeChance: 0,
    regenPerSecond: 5,
  },
  goblin: {
    health: 40,
    speed: 112,
    reward: 8,
    dodgeChance: 0.15,
    regenPerSecond: 0,
  },
}

export const PROJECTILE_SPEED: Record<ProjectileType, number> = {
  arrow: 520,
  orb: 360,
  cannonball: 260,
}

export const WAVE_DEFINITIONS: WaveDefinition[] = [
  [{ type: 'orc', count: 7, spawnIntervalMs: 760 }],
  [{ type: 'orc', count: 10, spawnIntervalMs: 700 }],
  [
    { type: 'orc', count: 8, spawnIntervalMs: 620 },
    { type: 'goblin', count: 7, spawnIntervalMs: 500 },
  ],
  [
    { type: 'orc', count: 10, spawnIntervalMs: 580 },
    { type: 'troll', count: 3, spawnIntervalMs: 1200 },
  ],
  [
    { type: 'goblin', count: 14, spawnIntervalMs: 390 },
    { type: 'orc', count: 8, spawnIntervalMs: 540 },
  ],
  [
    { type: 'troll', count: 6, spawnIntervalMs: 1080 },
    { type: 'goblin', count: 10, spawnIntervalMs: 360 },
  ],
  [
    { type: 'orc', count: 13, spawnIntervalMs: 440 },
    { type: 'troll', count: 6, spawnIntervalMs: 980 },
  ],
  [
    { type: 'goblin', count: 20, spawnIntervalMs: 280 },
    { type: 'troll', count: 5, spawnIntervalMs: 900 },
  ],
  [
    { type: 'orc', count: 16, spawnIntervalMs: 380 },
    { type: 'goblin', count: 16, spawnIntervalMs: 280 },
    { type: 'troll', count: 5, spawnIntervalMs: 860 },
  ],
  [
    { type: 'orc', count: 20, spawnIntervalMs: 340 },
    { type: 'goblin', count: 20, spawnIntervalMs: 250 },
    { type: 'troll', count: 8, spawnIntervalMs: 740 },
  ],
]
