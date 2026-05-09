import { useCallback, useMemo, useRef, useState } from 'react'
import {
  STARTING_GOLD,
  STARTING_LIVES,
  TILE_SIZE,
  TOTAL_WAVES,
  TOWER_STATS,
  towerRemoveRefundGold,
  WAVE_DEFINITIONS,
  type EnemyType,
  type TowerType,
} from '../game/constants'
import {
  enemiesInRadius,
  findEnemyNearPoint,
  updateProjectileMotion,
} from '../game/engine/collision'
import { buildPathData } from '../game/engine/pathfinding'
import { Enemy } from '../game/entities/Enemy'
import { Projectile } from '../game/entities/Projectile'
import { Tower } from '../game/entities/Tower'
import { isBuildableTile } from '../game/maps/level1'
import { level1Waypoints } from '../game/maps/level1'

interface SpawnEvent {
  type: EnemyType
  spawnAtMs: number
}

export interface ExplosionEffect {
  id: string
  x: number
  y: number
  radius: number
  endsAtMs: number
}

type GameStatus = 'playing' | 'victory' | 'gameover'

export interface GameSnapshot {
  towers: Tower[]
  enemies: Enemy[]
  projectiles: Projectile[]
  explosions: ExplosionEffect[]
  simulationMs: number
  gold: number
  lives: number
  waveNumber: number
  selectedTowerType: TowerType | null
  selectedTowerId: string | null
  hoveredCell: { x: number; y: number } | null
  gameSpeed: 1 | 2
  paused: boolean
  status: GameStatus
  waveInProgress: boolean
  canSendWave: boolean
  nextSpawnInMs: number | null
}

export interface InternalState extends GameSnapshot {
  pendingSpawns: SpawnEvent[]
}

const pathData = buildPathData(level1Waypoints)

const createInitialState = (): InternalState => ({
  towers: [],
  enemies: [],
  projectiles: [],
  explosions: [],
  simulationMs: 0,
  gold: STARTING_GOLD,
  lives: STARTING_LIVES,
  waveNumber: 0,
  selectedTowerType: null,
  selectedTowerId: null,
  hoveredCell: null,
  gameSpeed: 1,
  paused: false,
  status: 'playing',
  waveInProgress: false,
  canSendWave: true,
  nextSpawnInMs: null,
  pendingSpawns: [],
})

let idSeed = 0
const nextId = (prefix: string): string => `${prefix}-${idSeed++}`

const isTileOccupied = (towers: Tower[], x: number, y: number): boolean =>
  towers.some((tower) => tower.tileX === x && tower.tileY === y)

/** One simulation step; reads/writes no refs — safe to chain off latest state. */
const simulateStep = (prev: InternalState, deltaSeconds: number): InternalState => {
  if (prev.status !== 'playing' || prev.paused) {
    return prev
  }

  const simulationMs = prev.simulationMs + deltaSeconds * 1000
  let gold = prev.gold
  let lives = prev.lives
  const towers = [...prev.towers]
  let enemies = [...prev.enemies]
  const projectiles = [...prev.projectiles]
  const explosions = prev.explosions.filter((effect) => effect.endsAtMs > simulationMs)
  const pendingSpawns = [...prev.pendingSpawns]

  while (pendingSpawns.length > 0 && pendingSpawns[0].spawnAtMs <= simulationMs) {
    const spawn = pendingSpawns.shift()
    if (!spawn) {
      break
    }
    enemies.push(new Enemy(nextId('enemy'), spawn.type, pathData))
  }

  const escapedEnemyIds = new Set<string>()
  for (const enemy of enemies) {
    const reachedCastle = enemy.update(deltaSeconds, simulationMs, pathData)
    if (reachedCastle) {
      escapedEnemyIds.add(enemy.id)
      lives -= 1
    }
  }
  enemies = enemies.filter((enemy) => !escapedEnemyIds.has(enemy.id))

  for (const tower of towers) {
    const target = tower.findNearestTarget(enemies)
    if (!target || !tower.canShoot(simulationMs)) {
      continue
    }

    tower.markShot(simulationMs)
    if (tower.type === 'archer') {
      projectiles.push(
        new Projectile(nextId('proj'), 'arrow', { x: tower.centerX, y: tower.centerY }, target.id, tower.damage),
      )
    } else if (tower.type === 'mage') {
      projectiles.push(
        new Projectile(
          nextId('proj'),
          'orb',
          { x: tower.centerX, y: tower.centerY },
          target.id,
          tower.damage,
          0,
          1000,
        ),
      )
    } else {
      projectiles.push(
        new Projectile(
          nextId('proj'),
          'cannonball',
          { x: tower.centerX, y: tower.centerY },
          target.id,
          tower.damage,
          TILE_SIZE,
        ),
      )
    }
  }

  const remainingProjectiles: Projectile[] = []
  for (const projectile of projectiles) {
    const trackedTarget = enemies.find((enemy) => enemy.id === projectile.targetId)
    if (trackedTarget) {
      const didHit = updateProjectileMotion(projectile, trackedTarget, deltaSeconds)
      if (!didHit) {
        remainingProjectiles.push(projectile)
        continue
      }
    }

    const impactTarget =
      trackedTarget ?? findEnemyNearPoint(enemies, projectile.position.x, projectile.position.y)
    if (!impactTarget) {
      continue
    }

    if (Math.random() < impactTarget.dodgeChance) {
      continue
    }

    if (projectile.splashRadius > 0) {
      explosions.push({
        id: nextId('boom'),
        x: impactTarget.position.x,
        y: impactTarget.position.y,
        radius: projectile.splashRadius,
        endsAtMs: simulationMs + 220,
      })
      for (const enemy of enemiesInRadius(
        enemies,
        impactTarget.position.x,
        impactTarget.position.y,
        projectile.splashRadius,
      )) {
        enemy.applyDamage(projectile.damage)
      }
    } else {
      impactTarget.applyDamage(projectile.damage)
    }

    if (projectile.slowDurationMs > 0) {
      impactTarget.applySlow(simulationMs, projectile.slowDurationMs)
    }
  }

  enemies = enemies.filter((enemy) => {
    if (enemy.isAlive) {
      return true
    }
    gold += enemy.reward
    return false
  })

  const waveInProgress = pendingSpawns.length > 0 || enemies.length > 0
  const canSendWave = !waveInProgress && prev.waveNumber < TOTAL_WAVES
  const status: GameStatus =
    lives <= 0
      ? 'gameover'
      : prev.waveNumber >= TOTAL_WAVES && !waveInProgress
        ? 'victory'
        : 'playing'

  const nextSpawnInMs =
    pendingSpawns.length > 0 ? Math.max(0, pendingSpawns[0].spawnAtMs - simulationMs) : null

  return {
    ...prev,
    towers,
    enemies,
    projectiles: remainingProjectiles,
    explosions,
    simulationMs,
    pendingSpawns,
    gold,
    lives,
    waveInProgress,
    canSendWave,
    status,
    paused: status !== 'playing' ? false : prev.paused,
    nextSpawnInMs,
  }
}

export const useGameState = () => {
  const [state, setState] = useState<InternalState>(() => createInitialState())
  const gameRef = useRef<InternalState>(state)

  const commit = useCallback((next: InternalState) => {
    gameRef.current = next
    setState(next)
  }, [])

  const canPlaceTower = useCallback(
    (cell: { x: number; y: number } | null): boolean => {
      if (!cell || !state.selectedTowerType) {
        return false
      }

      return isBuildableTile(cell.x, cell.y) && !isTileOccupied(state.towers, cell.x, cell.y)
    },
    [state.selectedTowerType, state.towers],
  )

  const selectTowerType = useCallback((towerType: TowerType | null) => {
    const prev = gameRef.current
    commit({
      ...prev,
      selectedTowerType: towerType,
      selectedTowerId: null,
    })
  }, [commit])

  const selectPlacedTower = useCallback((towerId: string | null) => {
    const prev = gameRef.current
    commit({
      ...prev,
      selectedTowerId: towerId,
      selectedTowerType: null,
    })
  }, [commit])

  const setHoveredCell = useCallback((cell: { x: number; y: number } | null) => {
    const prev = gameRef.current
    commit({
      ...prev,
      hoveredCell: cell,
    })
  }, [commit])

  const placeTower = useCallback(
    (cell: { x: number; y: number }) => {
      const prev = gameRef.current
      if (!prev.selectedTowerType || prev.status !== 'playing') {
        return
      }

      const stats = TOWER_STATS[prev.selectedTowerType]
      const valid =
        prev.gold >= stats.cost &&
        isBuildableTile(cell.x, cell.y) &&
        !isTileOccupied(prev.towers, cell.x, cell.y)

      if (!valid) {
        return
      }

      const tower = new Tower(nextId('tower'), prev.selectedTowerType, cell.x, cell.y)
      commit({
        ...prev,
        towers: [...prev.towers, tower],
        gold: prev.gold - stats.cost,
      })
    },
    [commit],
  )

  const removeTower = useCallback(
    (towerId: string) => {
      const prev = gameRef.current
      if (prev.status !== 'playing') {
        return
      }

      const tower = prev.towers.find((entry) => entry.id === towerId)
      if (!tower) {
        return
      }

      commit({
        ...prev,
        towers: prev.towers.filter((entry) => entry.id !== towerId),
        gold: prev.gold + towerRemoveRefundGold(tower.cost),
        selectedTowerId: null,
      })
    },
    [commit],
  )

  const sendNextWave = useCallback(() => {
    const prev = gameRef.current
    if (!prev.canSendWave || prev.waveNumber >= TOTAL_WAVES || prev.status !== 'playing') {
      return
    }

    const waveDefinition = WAVE_DEFINITIONS[prev.waveNumber]
    let nextSpawnMs = prev.simulationMs + 300
    const pendingSpawns: SpawnEvent[] = []
    for (const entry of waveDefinition) {
      for (let i = 0; i < entry.count; i += 1) {
        pendingSpawns.push({ type: entry.type, spawnAtMs: nextSpawnMs })
        nextSpawnMs += entry.spawnIntervalMs
      }
    }

    commit({
      ...prev,
      waveNumber: prev.waveNumber + 1,
      canSendWave: false,
      waveInProgress: true,
      pendingSpawns,
    })
  }, [commit])

  const toggleGameSpeed = useCallback(() => {
    const prev = gameRef.current
    commit({
      ...prev,
      gameSpeed: prev.gameSpeed === 1 ? 2 : 1,
    })
  }, [commit])

  const togglePause = useCallback(() => {
    const prev = gameRef.current
    commit({
      ...prev,
      paused: prev.status === 'playing' ? !prev.paused : false,
    })
  }, [commit])

  const resetGame = useCallback(() => {
    idSeed = 0
    const fresh = createInitialState()
    commit(fresh)
  }, [commit])

  const advanceFrame = useCallback(
    (deltaSeconds: number) => {
      const prev = gameRef.current
      if (prev.status !== 'playing' || prev.paused) {
        return
      }

      const next = simulateStep(prev, deltaSeconds)
      commit(next)
    },
    [commit],
  )

  const selectedPlacedTower = useMemo(
    () => state.towers.find((tower) => tower.id === state.selectedTowerId) ?? null,
    [state.selectedTowerId, state.towers],
  )

  const snapshot: GameSnapshot = useMemo(
    () => ({
      towers: state.towers,
      enemies: state.enemies,
      projectiles: state.projectiles,
      explosions: state.explosions,
      simulationMs: state.simulationMs,
      gold: state.gold,
      lives: state.lives,
      waveNumber: state.waveNumber,
      selectedTowerType: state.selectedTowerType,
      selectedTowerId: state.selectedTowerId,
      hoveredCell: state.hoveredCell,
      gameSpeed: state.gameSpeed,
      paused: state.paused,
      status: state.status,
      waveInProgress: state.waveInProgress,
      canSendWave: state.canSendWave,
      nextSpawnInMs: state.nextSpawnInMs,
    }),
    [state],
  )

  return {
    state: snapshot,
    simulationRef: gameRef,
    selectedPlacedTower,
    actions: {
      advanceFrame,
      canPlaceTower,
      placeTower,
      resetGame,
      selectPlacedTower,
      selectTowerType,
      removeTower,
      sendNextWave,
      setHoveredCell,
      toggleGameSpeed,
      togglePause,
    },
  }
}
