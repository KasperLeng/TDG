export type UpdateFn = (deltaSeconds: number, nowMs: number) => void
export type RenderFn = () => void

export const createGameLoop = (update: UpdateFn, render: RenderFn) => {
  let animationFrame = 0
  let lastMs = performance.now()

  const tick = (nowMs: number) => {
    const deltaSeconds = Math.min((nowMs - lastMs) / 1000, 0.05)
    lastMs = nowMs
    update(deltaSeconds, nowMs)
    render()
    animationFrame = requestAnimationFrame(tick)
  }

  return {
    start() {
      lastMs = performance.now()
      animationFrame = requestAnimationFrame(tick)
    },
    stop() {
      cancelAnimationFrame(animationFrame)
    },
  }
}
