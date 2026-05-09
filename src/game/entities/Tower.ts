import { TILE_SIZE, TOWER_STATS, type TowerType } from '../constants'
import { Enemy } from './Enemy'

export class Tower {
  id: string

  type: TowerType

  tileX: number

  tileY: number

  damage: number

  rangeTiles: number

  cooldownMs: number

  cost: number

  rotation = 0

  lastShotMs = -10_000

  flashUntilMs = 0

  constructor(id: string, type: TowerType, tileX: number, tileY: number) {
    const stats = TOWER_STATS[type]
    this.id = id
    this.type = type
    this.tileX = tileX
    this.tileY = tileY
    this.damage = stats.damage
    this.rangeTiles = stats.rangeTiles
    this.cooldownMs = stats.cooldownMs
    this.cost = stats.cost
  }

  get centerX(): number {
    return this.tileX * TILE_SIZE + TILE_SIZE / 2
  }

  get centerY(): number {
    return this.tileY * TILE_SIZE + TILE_SIZE / 2
  }

  get rangePixels(): number {
    return this.rangeTiles * TILE_SIZE
  }

  canShoot(nowMs: number): boolean {
    return nowMs - this.lastShotMs >= this.cooldownMs
  }

  markShot(nowMs: number): void {
    this.lastShotMs = nowMs
    this.flashUntilMs = nowMs + 100
  }

  findNearestTarget(enemies: Enemy[]): Enemy | null {
    let selected: Enemy | null = null
    let bestProgress = Number.NEGATIVE_INFINITY
    let bestDistance = Number.POSITIVE_INFINITY

    for (const enemy of enemies) {
      if (!enemy.isAlive) {
        continue
      }

      const dx = enemy.position.x - this.centerX
      const dy = enemy.position.y - this.centerY
      const distance = Math.hypot(dx, dy)
      if (distance > this.rangePixels) {
        continue
      }

      if (
        enemy.progress > bestProgress ||
        (enemy.progress === bestProgress && distance < bestDistance)
      ) {
        bestProgress = enemy.progress
        bestDistance = distance
        selected = enemy
      }
    }

    if (selected) {
      this.rotation = Math.atan2(selected.position.y - this.centerY, selected.position.x - this.centerX)
    }

    return selected
  }
}
