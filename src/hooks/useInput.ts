import { useMemo, type MouseEvent as ReactMouseEvent } from 'react'
import { GRID_COLS, GRID_ROWS, TILE_SIZE } from '../game/constants'

export interface GridCell {
  x: number
  y: number
}

const toGridCell = (canvas: HTMLCanvasElement, clientX: number, clientY: number): GridCell | null => {
  const rect = canvas.getBoundingClientRect()
  const x = Math.floor((clientX - rect.left) / TILE_SIZE)
  const y = Math.floor((clientY - rect.top) / TILE_SIZE)

  if (x < 0 || y < 0 || x >= GRID_COLS || y >= GRID_ROWS) {
    return null
  }

  return { x, y }
}

export const useInput = () => {
  return useMemo(
    () => ({
      getCellFromMouseEvent(event: ReactMouseEvent<HTMLCanvasElement, MouseEvent>): GridCell | null {
        return toGridCell(event.currentTarget, event.clientX, event.clientY)
      },
    }),
    [],
  )
}
