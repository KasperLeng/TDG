import { PROJECTILE_SPEED, type ProjectileType } from '../constants'
import type { Vec2 } from '../engine/pathfinding'

export class Projectile {
  id: string

  type: ProjectileType

  position: Vec2

  targetId: string

  speed: number

  damage: number

  splashRadius: number

  slowDurationMs: number

  constructor(
    id: string,
    type: ProjectileType,
    origin: Vec2,
    targetId: string,
    damage: number,
    splashRadius = 0,
    slowDurationMs = 0,
  ) {
    this.id = id
    this.type = type
    this.position = { ...origin }
    this.targetId = targetId
    this.speed = PROJECTILE_SPEED[type]
    this.damage = damage
    this.splashRadius = splashRadius
    this.slowDurationMs = slowDurationMs
  }
}
