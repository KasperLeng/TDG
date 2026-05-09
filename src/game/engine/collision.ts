import { Enemy } from '../entities/Enemy'
import { Projectile } from '../entities/Projectile'

export const HIT_RADIUS = 16

export const updateProjectileMotion = (
  projectile: Projectile,
  target: Enemy,
  deltaSeconds: number,
): boolean => {
  const dx = target.position.x - projectile.position.x
  const dy = target.position.y - projectile.position.y
  const distance = Math.hypot(dx, dy)

  if (distance <= HIT_RADIUS) {
    return true
  }

  const maxMove = projectile.speed * deltaSeconds
  if (maxMove >= distance) {
    projectile.position.x = target.position.x
    projectile.position.y = target.position.y
    return true
  }

  const step = maxMove / distance
  projectile.position.x += dx * step
  projectile.position.y += dy * step
  return false
}

export const enemiesInRadius = (
  enemies: Enemy[],
  centerX: number,
  centerY: number,
  radius: number,
): Enemy[] => {
  const radiusSquared = radius * radius
  return enemies.filter((enemy) => {
    const dx = enemy.position.x - centerX
    const dy = enemy.position.y - centerY
    return dx * dx + dy * dy <= radiusSquared
  })
}

export const findEnemyNearPoint = (
  enemies: Enemy[],
  x: number,
  y: number,
  radius = HIT_RADIUS,
): Enemy | null => {
  const radiusSquared = radius * radius
  let nearest: Enemy | null = null
  let nearestDistanceSquared = Number.POSITIVE_INFINITY

  for (const enemy of enemies) {
    const dx = enemy.position.x - x
    const dy = enemy.position.y - y
    const distanceSquared = dx * dx + dy * dy
    if (distanceSquared > radiusSquared) {
      continue
    }
    if (distanceSquared < nearestDistanceSquared) {
      nearestDistanceSquared = distanceSquared
      nearest = enemy
    }
  }

  return nearest
}
