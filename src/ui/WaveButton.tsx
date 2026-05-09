interface WaveButtonProps {
  canSendWave: boolean
  onSendWave: () => void
}

export const WaveButton = ({ canSendWave, onSendWave }: WaveButtonProps) => {
  return (
    <button type="button" className="wave-btn" onClick={onSendWave} disabled={!canSendWave}>
      Send Next Wave (Space)
    </button>
  )
}
