import { TILE_SIZE } from '../constants'
import type { Waypoint } from '../maps/level1'

export interface Vec2 {
  x: number
  y: number
}

export interface PathData {
  points: Vec2[]
  segmentLengths: number[]
  totalLength: number
}

const toWorldPoint = (waypoint: Waypoint): Vec2 => ({
  x: waypoint.x * TILE_SIZE + TILE_SIZE / 2,
  y: waypoint.y * TILE_SIZE + TILE_SIZE / 2,
})

export const buildPathData = (waypoints: Waypoint[]): PathData => {
  const points = waypoints.map(toWorldPoint)
  const segmentLengths: number[] = []
  let totalLength = 0

  for (let i = 0; i < points.length - 1; i += 1) {
    const dx = points[i + 1].x - points[i].x
    const dy = points[i + 1].y - points[i].y
    const length = Math.hypot(dx, dy)
    segmentLengths.push(length)
    totalLength += length
  }

  return {
    points,
    segmentLengths,
    totalLength,
  }
}

export const pointAlongPath = (path: PathData, distance: number): Vec2 => {
  if (distance <= 0) {
    return path.points[0]
  }

  if (distance >= path.totalLength) {
    return path.points[path.points.length - 1]
  }

  let traversed = 0

  for (let i = 0; i < path.segmentLengths.length; i += 1) {
    const segmentLength = path.segmentLengths[i]
    if (traversed + segmentLength >= distance) {
      const from = path.points[i]
      const to = path.points[i + 1]
      const ratio = (distance - traversed) / segmentLength
      return {
        x: from.x + (to.x - from.x) * ratio,
        y: from.y + (to.y - from.y) * ratio,
      }
    }
    traversed += segmentLength
  }

  return path.points[path.points.length - 1]
}
