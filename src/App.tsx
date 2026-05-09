import { useEffect } from 'react'
import { GameCanvas } from './game/GameCanvas'
import { TOTAL_WAVES } from './game/constants'
import { useGameState } from './hooks/useGameState'
import { GameOverScreen } from './ui/GameOverScreen'
import { HUD } from './ui/HUD'
import { TowerPanel } from './ui/TowerPanel'
import { WaveButton } from './ui/WaveButton'

function App() {
  const { state, simulationRef, selectedPlacedTower, actions } = useGameState()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault()
        actions.sendNextWave()
      } else if (event.code === 'KeyP') {
        actions.togglePause()
      } else if (event.code === 'Escape') {
        actions.selectTowerType(null)
        actions.selectPlacedTower(null)
      } else if (
        (event.code === 'Delete' || event.code === 'Backspace') &&
        selectedPlacedTower
      ) {
        event.preventDefault()
        actions.removeTower(selectedPlacedTower.id)
      } else if (event.key === '1') {
        actions.selectTowerType('archer')
      } else if (event.key === '2') {
        actions.selectTowerType('mage')
      } else if (event.key === '3') {
        actions.selectTowerType('cannon')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [actions, selectedPlacedTower])

  return (
    <main className="game-shell">
      <div className="game-stage">
        <HUD
          waveNumber={state.waveNumber}
          totalWaves={TOTAL_WAVES}
          lives={state.lives}
          gold={state.gold}
          gameSpeed={state.gameSpeed}
          paused={state.paused}
          waveInProgress={state.waveInProgress}
          canSendWave={state.canSendWave}
          nextSpawnInMs={state.nextSpawnInMs}
          onToggleSpeed={actions.toggleGameSpeed}
          onTogglePause={actions.togglePause}
        />
        <GameCanvas
          simulationRef={simulationRef}
          advanceFrame={actions.advanceFrame}
          placeTower={actions.placeTower}
          removeTower={actions.removeTower}
          selectPlacedTower={actions.selectPlacedTower}
          setHoveredCell={actions.setHoveredCell}
        />
        <WaveButton
          canSendWave={state.canSendWave && state.status === 'playing'}
          onSendWave={actions.sendNextWave}
        />
        {state.status !== 'playing' && (
          <GameOverScreen status={state.status} onRestart={actions.resetGame} />
        )}
      </div>

      <TowerPanel
        selectedTowerType={state.selectedTowerType}
        selectedPlacedTower={selectedPlacedTower}
        gold={state.gold}
        onSelectTowerType={actions.selectTowerType}
        onRemoveTower={actions.removeTower}
      />
    </main>
  )
}

export default App
