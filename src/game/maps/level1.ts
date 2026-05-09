import { GRID_COLS, GRID_ROWS } from '../constants'

export interface Waypoint {
  x: number
  y: number
}

export const level1Waypoints: Waypoint[] = [
  { x: 0, y: 8 },
  { x: 4, y: 8 },
  { x: 4, y: 4 },
  { x: 9, y: 4 },
  { x: 9, y: 11 },
  { x: 14, y: 11 },
  { x: 14, y: 6 },
  { x: 19, y: 6 },
  { x: 19, y: 8 },
  { x: 23, y: 8 },
]

const toTileKey = (x: number, y: number) => `${x},${y}`

const fillSegmentTiles = (
  from: Waypoint,
  to: Waypoint,
  pathTiles: Set<string>,
): void => {
  const stepX = Math.sign(to.x - from.x)
  const stepY = Math.sign(to.y - from.y)
  const length = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))

  for (let i = 0; i <= length; i += 1) {
    const x = from.x + stepX * i
    const y = from.y + stepY * i
    pathTiles.add(toTileKey(x, y))
  }
}

const pathTiles = new Set<string>()

for (let i = 0; i < level1Waypoints.length - 1; i += 1) {
  fillSegmentTiles(level1Waypoints[i], level1Waypoints[i + 1], pathTiles)
}

export const level1PathTiles = pathTiles

export const isPathTile = (x: number, y: number): boolean =>
  level1PathTiles.has(toTileKey(x, y))

export const isBuildableTile = (x: number, y: number): boolean => {
  if (x < 0 || y < 0 || x >= GRID_COLS || y >= GRID_ROWS) {
    return false
  }

  return !isPathTile(x, y)
}
