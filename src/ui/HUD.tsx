interface HUDProps {
  waveNumber: number
  totalWaves: number
  lives: number
  gold: number
  gameSpeed: 1 | 2
  paused: boolean
  waveInProgress: boolean
  canSendWave: boolean
  nextSpawnInMs: number | null
  onToggleSpeed: () => void
  onTogglePause: () => void
}

export const HUD = ({
  waveNumber,
  totalWaves,
  lives,
  gold,
  gameSpeed,
  paused,
  waveInProgress,
  canSendWave,
  nextSpawnInMs,
  onToggleSpeed,
  onTogglePause,
}: HUDProps) => {
  const prepLabel = canSendWave
    ? 'Prep Ready'
    : nextSpawnInMs !== null
      ? `Spawn ${(nextSpawnInMs / 1000).toFixed(1)}s`
      : waveInProgress
        ? 'Wave Active'
        : 'Holding'

  return (
    <div className="hud">
      <div>Wave {waveNumber}/{totalWaves}</div>
      <div className="hud-stat">
        <span className="icon-heart" aria-hidden />
        {lives}
      </div>
      <div className="hud-stat">
        <span className="icon-coin" aria-hidden />
        {gold}
      </div>
      <div className="hud-prep">{paused ? 'Paused' : prepLabel}</div>
      <button type="button" onClick={onToggleSpeed} className="speed-btn">
        Speed {gameSpeed}x
      </button>
      <button type="button" onClick={onTogglePause} className="speed-btn">
        {paused ? 'Resume (P)' : 'Pause (P)'}
      </button>
    </div>
  )
}
