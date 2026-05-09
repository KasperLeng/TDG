interface GameOverScreenProps {
  status: 'victory' | 'gameover'
  onRestart: () => void
}

export const GameOverScreen = ({ status, onRestart }: GameOverScreenProps) => {
  return (
    <div className="end-screen">
      <div className="end-card">
        <h2>{status === 'victory' ? 'Victory!' : 'Game Over'}</h2>
        <button type="button" onClick={onRestart}>
          Play Again
        </button>
      </div>
    </div>
  )
}
