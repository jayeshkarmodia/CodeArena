import { useEffect, useRef } from 'react'
import { useTheme } from '../hooks/useTheme'

// A static, mirrored dot field frames the hero without competing with the editor.
export function SignalField() {
  const ref = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    function draw() {
      if (!canvas || !ctx) return
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.scale(dpr, dpr)
      const reach = Math.min(width * 0.35, 550)
      for (const side of [-1, 1]) {
        for (let row = 0; row < 38; row++) {
          const depth = row / 37
          for (let col = 0; col < reach; col += 7) {
            const t = col / reach
            const x = side === -1 ? col : width - col
            const wave = Math.sin(5.5 * t - depth * 2.8 + side * 0.45) * (1 - t) * 39
            const y = height * .41 + t * 103 + depth * (65 + 43 * (1 - t)) + wave + (side === 1 ? 12 : 0)
            const alpha = (1 - t) ** 1.3 * (.16 + .48 * Math.sin(Math.PI * depth)) * (theme === 'light' ? .78 : 1)
            ctx.fillStyle = theme === 'dark' ? 'rgba(153,115,250,' + alpha + ')' : 'rgba(100,65,180,' + alpha + ')'
            ctx.fillRect(x, y, 1.5, 1.5)
          }
        }
      }
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    draw()
    return () => observer.disconnect()
  }, [theme])
  return <canvas ref={ref} className="signal-field" aria-hidden="true" />
}
