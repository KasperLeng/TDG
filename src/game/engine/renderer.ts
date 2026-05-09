import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GRID_COLS,
  GRID_ROWS,
  TILE_SIZE,
  type TowerType,
} from '../constants'
import { Enemy } from '../entities/Enemy'
import { Projectile } from '../entities/Projectile'
import { Tower } from '../entities/Tower'
import { isPathTile } from '../maps/level1'
import { type ExplosionEffect } from '../../hooks/useGameState'

const drawPixelBlock = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pixelSize: number,
  color: string,
): void => {
  ctx.fillStyle = color
  ctx.fillRect(Math.floor(x), Math.floor(y), pixelSize, pixelSize)
}

const drawTile = (ctx: CanvasRenderingContext2D, col: number, row: number): void => {
  const x = col * TILE_SIZE
  const y = row * TILE_SIZE
  const path = isPathTile(col, row)

  ctx.fillStyle = path ? '#6d5738' : '#294a2e'
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)

  const px = 8
  for (let iy = 0; iy < TILE_SIZE; iy += px) {
    for (let ix = 0; ix < TILE_SIZE; ix += px) {
      const noise = (col * 17 + row * 13 + ix + iy) % 3
      if (path) {
        const shades = ['#5b4730', '#7f6642', '#8f7550']
        drawPixelBlock(ctx, x + ix, y + iy, px, shades[noise])
      } else {
        const shades = ['#315938', '#35603d', '#2b4f31']
        drawPixelBlock(ctx, x + ix, y + iy, px, shades[noise])
      }
    }
  }

  ctx.strokeStyle = 'rgba(10, 10, 15, 0.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE, TILE_SIZE)
}

const towerPalette: Record<TowerType, string[]> = {
  archer: ['#8d5c3e', '#5e3a26', '#6a973a'],
  mage: ['#8f67c9', '#52358a', '#4d87d6'],
  cannon: ['#9da2a8', '#595f69', '#b14348'],
}

const drawTower = (ctx: CanvasRenderingContext2D, tower: Tower, nowMs: number): void => {
  const baseX = tower.tileX * TILE_SIZE
  const baseY = tower.tileY * TILE_SIZE
  const colors = towerPalette[tower.type]

  // Shadow keeps tower silhouettes readable on busy terrain.
  drawPixelBlock(ctx, baseX + 8, baseY + 28, 20, 'rgba(0,0,0,0.28)')

  if (tower.type === 'archer') {
    drawPixelBlock(ctx, baseX + 8, baseY + 12, 8, colors[1])
    drawPixelBlock(ctx, baseX + 16, baseY + 12, 8, colors[0])
    drawPixelBlock(ctx, baseX + 12, baseY + 20, 8, colors[0])
    drawPixelBlock(ctx, baseX + 10, baseY + 8, 4, colors[2])
    drawPixelBlock(ctx, baseX + 20, baseY + 8, 4, colors[2])
  } else if (tower.type === 'mage') {
    drawPixelBlock(ctx, baseX + 8, baseY + 16, 8, colors[1])
    drawPixelBlock(ctx, baseX + 16, baseY + 16, 8, colors[0])
    drawPixelBlock(ctx, baseX + 12, baseY + 24, 8, colors[2])
    drawPixelBlock(ctx, baseX + 14, baseY + 6, 4, '#d7c3ff')
    drawPixelBlock(ctx, baseX + 10, baseY + 10, 4, colors[0])
    drawPixelBlock(ctx, baseX + 18, baseY + 10, 4, colors[0])
  } else {
    drawPixelBlock(ctx, baseX + 6, baseY + 16, 10, colors[1])
    drawPixelBlock(ctx, baseX + 16, baseY + 16, 10, colors[0])
    drawPixelBlock(ctx, baseX + 10, baseY + 24, 8, colors[2])
    drawPixelBlock(ctx, baseX + 12, baseY + 10, 12, '#808791')
  }

  const muzzleLength = tower.type === 'archer' ? 15 : tower.type === 'mage' ? 16 : 17
  const endX = tower.centerX + Math.cos(tower.rotation) * muzzleLength
  const endY = tower.centerY + Math.sin(tower.rotation) * muzzleLength

  ctx.strokeStyle =
    nowMs <= tower.flashUntilMs
      ? tower.type === 'mage'
        ? '#f0c4ff'
        : '#ffeb84'
      : '#11151d'
  ctx.lineWidth = tower.type === 'cannon' ? 5 : 3.5
  ctx.beginPath()
  ctx.moveTo(tower.centerX, tower.centerY)
  ctx.lineTo(endX, endY)
  ctx.stroke()

  if (tower.type === 'mage') {
    drawPixelBlock(ctx, endX - 2, endY - 2, 4, nowMs <= tower.flashUntilMs ? '#f7dcff' : '#bfa6ff')
  } else if (tower.type === 'archer') {
    drawPixelBlock(ctx, endX - 1, endY - 1, 3, '#d8c287')
  }
}

const drawEnemy = (ctx: CanvasRenderingContext2D, enemy: Enemy, nowMs: number): void => {
  const phase = Math.floor(nowMs / 300) % 2
  const bob = phase === 0 ? 0 : 1
  const x = enemy.position.x - 12
  const y = enemy.position.y - 12 + bob

  const bodyColor =
    enemy.type === 'orc' ? '#58a350' : enemy.type === 'troll' ? '#4a5056' : '#b3c952'
  drawPixelBlock(ctx, x + 4, y + 3, 8, bodyColor)
  drawPixelBlock(ctx, x + 12, y + 3, 8, bodyColor)
  drawPixelBlock(ctx, x + 8, y + 11, 8, bodyColor)
  drawPixelBlock(ctx, x + 9, y + 7, 2, '#11151d')
  drawPixelBlock(ctx, x + 15, y + 7, 2, '#11151d')

  drawPixelBlock(ctx, x + 2, y + (phase === 0 ? 11 : 13), 3, '#1d2128')
  drawPixelBlock(ctx, x + 19, y + (phase === 0 ? 13 : 11), 3, '#1d2128')
  drawPixelBlock(ctx, x + 4, y + (phase === 0 ? 20 : 18), 4, '#202326')
  drawPixelBlock(ctx, x + 16, y + (phase === 0 ? 18 : 20), 4, '#202326')

  const healthRatio = enemy.health / enemy.maxHealth
  ctx.fillStyle = '#502126'
  ctx.fillRect(enemy.position.x - 14, enemy.position.y - 18, 28, 4)
  ctx.fillStyle =
    healthRatio > 0.5 ? '#58b046' : healthRatio > 0.25 ? '#d5b13f' : '#be4044'
  ctx.fillRect(enemy.position.x - 14, enemy.position.y - 18, 28 * healthRatio, 4)
}

const drawProjectile = (ctx: CanvasRenderingContext2D, projectile: Projectile): void => {
  const x = projectile.position.x
  const y = projectile.position.y
  if (projectile.type === 'arrow') {
    drawPixelBlock(ctx, x - 3, y - 2, 4, '#dfd6a7')
    return
  }

  if (projectile.type === 'orb') {
    drawPixelBlock(ctx, x - 4, y - 4, 8, '#b36cff')
    drawPixelBlock(ctx, x - 10, y - 2, 4, 'rgba(179,108,255,0.45)')
    return
  }

  drawPixelBlock(ctx, x - 5, y - 5, 10, '#3f444c')
  drawPixelBlock(ctx, x - 2, y - 2, 4, '#a2a8b1')
}

const drawGhostTower = (
  ctx: CanvasRenderingContext2D,
  selectedTowerType: TowerType | null,
  hoveredCell: { x: number; y: number } | null,
  canPlace: boolean,
  rangePixels: number | null,
): void => {
  if (!selectedTowerType || !hoveredCell) {
    return
  }

  ctx.fillStyle = canPlace ? 'rgba(130, 228, 138, 0.45)' : 'rgba(228, 103, 103, 0.45)'
  ctx.fillRect(hoveredCell.x * TILE_SIZE, hoveredCell.y * TILE_SIZE, TILE_SIZE, TILE_SIZE)

  const centerX = hoveredCell.x * TILE_SIZE + TILE_SIZE / 2
  const centerY = hoveredCell.y * TILE_SIZE + TILE_SIZE / 2
  ctx.fillStyle = canPlace ? 'rgba(181, 240, 187, 0.65)' : 'rgba(245, 166, 166, 0.65)'
  if (selectedTowerType === 'archer') {
    ctx.fillRect(centerX - 8, centerY - 6, 16, 12)
  } else if (selectedTowerType === 'mage') {
    ctx.fillRect(centerX - 6, centerY - 8, 12, 16)
  } else {
    ctx.fillRect(centerX - 10, centerY - 6, 20, 12)
  }

  if (rangePixels) {
    ctx.beginPath()
    ctx.strokeStyle = canPlace ? 'rgba(148, 234, 155, 0.45)' : 'rgba(235, 148, 148, 0.45)'
    ctx.lineWidth = 1.25
    ctx.arc(centerX, centerY, rangePixels, 0, Math.PI * 2)
    ctx.stroke()
  }
}

const drawStartAndEnd = (ctx: CanvasRenderingContext2D): void => {
  const startY = 8 * TILE_SIZE - 28
  const castleX = CANVAS_WIDTH - 56
  const castleY = 8 * TILE_SIZE - 32

  // Forest gate at path start.
  drawPixelBlock(ctx, 0, startY + 10, 10, '#18251a')
  drawPixelBlock(ctx, 10, startY + 6, 10, '#233528')
  drawPixelBlock(ctx, 20, startY + 12, 8, '#1f2f22')
  drawPixelBlock(ctx, 26, startY + 2, 12, '#2b4130')
  drawPixelBlock(ctx, 8, startY + 20, 8, '#304134')

  // Castle at path end.
  drawPixelBlock(ctx, castleX, castleY + 16, 16, '#8d7a63')
  drawPixelBlock(ctx, castleX + 16, castleY + 8, 16, '#9d8a73')
  drawPixelBlock(ctx, castleX + 32, castleY + 16, 16, '#8d7a63')
  drawPixelBlock(ctx, castleX + 20, castleY + 24, 8, '#4a342b')
  drawPixelBlock(ctx, castleX + 10, castleY, 8, '#b89f80')
  drawPixelBlock(ctx, castleX + 26, castleY - 4, 8, '#b89f80')
  drawPixelBlock(ctx, castleX + 40, castleY, 8, '#b89f80')
}

const drawExplosion = (
  ctx: CanvasRenderingContext2D,
  effect: ExplosionEffect,
  nowMs: number,
): void => {
  const lifeRatio = Math.max(0, Math.min(1, (effect.endsAtMs - nowMs) / 220))
  const size = effect.radius * (1.4 - lifeRatio * 0.6)
  const centerX = effect.x - size / 2
  const centerY = effect.y - size / 2

  drawPixelBlock(ctx, centerX + size * 0.15, centerY + size * 0.2, size * 0.4, '#f7d474')
  drawPixelBlock(ctx, centerX + size * 0.3, centerY + size * 0.35, size * 0.35, '#f29b43')
  drawPixelBlock(ctx, centerX + size * 0.42, centerY + size * 0.45, size * 0.18, '#b3452c')
  drawPixelBlock(ctx, centerX + size * 0.55, centerY + size * 0.18, size * 0.12, '#f8e6a8')
  drawPixelBlock(ctx, centerX + size * 0.05, centerY + size * 0.55, size * 0.1, '#f8e6a8')
}

const drawVignetteAndScanlines = (ctx: CanvasRenderingContext2D): void => {
  const gradient = ctx.createRadialGradient(
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT / 2,
    120,
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT / 2,
    620,
  )
  gradient.addColorStop(0, 'rgba(0,0,0,0)')
  gradient.addColorStop(1, 'rgba(0,0,0,0.35)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  ctx.fillStyle = 'rgba(12, 14, 20, 0.11)'
  const travel = Math.floor((performance.now() / 32) % 4)
  for (let y = 0; y < CANVAS_HEIGHT; y += 4) {
    ctx.fillRect(0, y + (y % 8 === 0 ? travel : 0), CANVAS_WIDTH, 1)
  }
}

export interface RenderPayload {
  towers: Tower[]
  enemies: Enemy[]
  projectiles: Projectile[]
  explosions: ExplosionEffect[]
  selectedTowerType: TowerType | null
  hoveredCell: { x: number; y: number } | null
  canPlaceHoveredTower: boolean
  selectedTowerRangePixels: number | null
  selectedTowerId: string | null
  nowMs: number
}

export const renderFrame = (ctx: CanvasRenderingContext2D, payload: RenderPayload): void => {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      drawTile(ctx, col, row)
    }
  }

  drawStartAndEnd(ctx)
  drawGhostTower(
    ctx,
    payload.selectedTowerType,
    payload.hoveredCell,
    payload.canPlaceHoveredTower,
    payload.selectedTowerRangePixels,
  )

  for (const tower of payload.towers) {
    drawTower(ctx, tower, payload.nowMs)
  }
  for (const enemy of payload.enemies) {
    drawEnemy(ctx, enemy, payload.nowMs)
  }
  for (const projectile of payload.projectiles) {
    drawProjectile(ctx, projectile)
  }
  for (const effect of payload.explosions) {
    drawExplosion(ctx, effect, payload.nowMs)
  }

  const selectedTower = payload.towers.find((tower) => tower.id === payload.selectedTowerId)
  if (selectedTower) {
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(138, 161, 217, 0.55)'
    ctx.lineWidth = 1.5
    ctx.arc(
      selectedTower.centerX,
      selectedTower.centerY,
      selectedTower.rangePixels,
      0,
      Math.PI * 2,
    )
    ctx.stroke()
  }

  drawVignetteAndScanlines(ctx)
}
