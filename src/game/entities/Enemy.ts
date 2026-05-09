import { ENEMY_STATS, type EnemyType } from '../constants'
import { pointAlongPath, type PathData, type Vec2 } from '../engine/pathfinding'

export class Enemy {
  id: string

  type: EnemyType

  maxHealth: number

  health: number

  speed: number

  reward: number

  dodgeChance: number

  regenPerSecond: number

  progress = 0

  position: Vec2 = { x: 0, y: 0 }

  slowUntilMs = 0

  constructor(id: string, type: EnemyType, path: PathData) {
    const stats = ENEMY_STATS[type]
    this.id = id
    this.type = type
    this.maxHealth = stats.health
    this.health = stats.health
    this.speed = stats.speed
    this.reward = stats.reward
    this.dodgeChance = stats.dodgeChance
    this.regenPerSecond = stats.regenPerSecond
    this.position = pointAlongPath(path, 0)
  }

  get isAlive(): boolean {
    return this.health > 0
  }

  applyDamage(amount: number): void {
    this.health = Math.max(0, this.health - amount)
  }

  applySlow(nowMs: number, durationMs: number): void {
    this.slowUntilMs = Math.max(this.slowUntilMs, nowMs + durationMs)
  }

  update(deltaSeconds: number, nowMs: number, path: PathData): boolean {
    if (this.regenPerSecond > 0 && this.health > 0) {
      this.health = Math.min(this.maxHealth, this.health + this.regenPerSecond * deltaSeconds)
    }

    const moveSpeed = nowMs <= this.slowUntilMs ? this.speed * 0.7 : this.speed
    this.progress += moveSpeed * deltaSeconds
    this.position = pointAlongPath(path, this.progress)

    return this.progress >= path.totalLength
  }
}
