import {
  useEffect,
  useMemo,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from 'react'
import { CANVAS_HEIGHT, CANVAS_WIDTH, TILE_SIZE, TOWER_STATS } from './constants'
import { createGameLoop } from './engine/gameLoop'
import { renderFrame } from './engine/renderer'
import { isBuildableTile } from './maps/level1'
import { type InternalState } from '../hooks/useGameState'
import { useInput } from '../hooks/useInput'

interface GameCanvasProps {
  simulationRef: RefObject<InternalState>
  advanceFrame: (deltaSeconds: number) => void
  placeTower: (cell: { x: number; y: number }) => void
  removeTower: (towerId: string) => void
  selectPlacedTower: (towerId: string | null) => void
  setHoveredCell: (cell: { x: number; y: number } | null) => void
}

const isOccupied = (snap: InternalState, x: number, y: number): boolean =>
  snap.towers.some((tower) => tower.tileX === x && tower.tileY === y)

const canPlace = (snap: InternalState): boolean => {
  if (!snap.selectedTowerType || !snap.hoveredCell) {
    return false
  }
  return (
    isBuildableTile(snap.hoveredCell.x, snap.hoveredCell.y) &&
    !isOccupied(snap, snap.hoveredCell.x, snap.hoveredCell.y)
  )
}

export const GameCanvas = ({
  simulationRef,
  advanceFrame,
  placeTower,
  removeTower,
  selectPlacedTower,
  setHoveredCell,
}: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const input = useInput()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    context.imageSmoothingEnabled = false
    ctxRef.current = context

    const loop = createGameLoop(
      (deltaSeconds) => {
        const snap = simulationRef.current
        if (!snap) {
          return
        }
        const effectiveDelta = deltaSeconds * snap.gameSpeed
        advanceFrame(effectiveDelta)
      },
      () => {
        const latest = simulationRef.current
        const ctx = ctxRef.current
        if (!ctx || !latest) {
          return
        }
        renderFrame(ctx, {
          towers: latest.towers,
          enemies: latest.enemies,
          projectiles: latest.projectiles,
          explosions: latest.explosions,
          selectedTowerType: latest.selectedTowerType,
          hoveredCell: latest.hoveredCell,
          canPlaceHoveredTower: canPlace(latest),
          selectedTowerRangePixels: latest.selectedTowerType
            ? TOWER_STATS[latest.selectedTowerType].rangeTiles * TILE_SIZE
            : null,
          selectedTowerId: latest.selectedTowerId,
          nowMs: latest.simulationMs,
        })
      },
    )

    loop.start()
    return () => loop.stop()
  }, [advanceFrame, simulationRef])

  const onMouseMove = useMemo(
    () => (event: ReactMouseEvent<HTMLCanvasElement, MouseEvent>) => {
      setHoveredCell(input.getCellFromMouseEvent(event))
    },
    [input, setHoveredCell],
  )

  const onMouseLeave = useMemo(() => () => setHoveredCell(null), [setHoveredCell])

  const onClick = useMemo(
    () => (event: ReactMouseEvent<HTMLCanvasElement, MouseEvent>) => {
      const cell = input.getCellFromMouseEvent(event)
      if (!cell) {
        return
      }

      const snap = simulationRef.current
      if (!snap) {
        return
      }

      if (snap.selectedTowerType) {
        placeTower(cell)
        return
      }

      const tower = snap.towers.find((entry) => entry.tileX === cell.x && entry.tileY === cell.y)
      selectPlacedTower(tower?.id ?? null)
    },
    [input, placeTower, selectPlacedTower, simulationRef],
  )

  const onContextMenu = useMemo(
    () => (event: ReactMouseEvent<HTMLCanvasElement, MouseEvent>) => {
      event.preventDefault()
      const cell = input.getCellFromMouseEvent(event)
      if (!cell) {
        return
      }

      const snap = simulationRef.current
      if (!snap || snap.status !== 'playing') {
        return
      }

      const tower = snap.towers.find((entry) => entry.tileX === cell.x && entry.tileY === cell.y)
      if (tower) {
        removeTower(tower.id)
      }
    },
    [input, removeTower, simulationRef],
  )

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="game-canvas"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      onContextMenu={onContextMenu}
    />
  )
}

export const cellFromWorld = (x: number, y: number) => ({
  x: Math.floor(x / TILE_SIZE),
  y: Math.floor(y / TILE_SIZE),
})
