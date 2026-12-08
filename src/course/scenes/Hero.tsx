import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import type { SceneProps } from '../../kit/types'
import { alpha, sha256 } from '../crypto'

const LINES = ['Meet me at the library at 7', 'Card 4111 1111 1111 1111', 'Password: correct horse battery staple', 'Love you, see you soon']

/** Plaintext streams into a lock and comes out as ciphertext; then back again on the other side. */
export default function Hero(_: SceneProps) {
  return (
    <Canvas
      height={330}
      label="Messages flow into a padlock and emerge as scrambled ciphertext, then are unlocked again on the other side"
      draw={({ ctx, w, h, t, p }) => {
        const lx = w * 0.36
        const rx = w * 0.64
        const lock = (x: number, col: string, open: boolean) => {
          ctx.strokeStyle = col
          ctx.lineWidth = 7
          ctx.beginPath()
          ctx.arc(x, h / 2 - 26 - (open ? 10 : 0), 22, Math.PI, 0)
          ctx.stroke()
          ctx.fillStyle = col
          rrect(ctx, x - 34, h / 2 - 26, 68, 56, 10)
          ctx.fill()
          ctx.fillStyle = p.bg
          ctx.beginPath()
          ctx.arc(x, h / 2, 6, 0, Math.PI * 2)
          ctx.fill()
        }
        LINES.forEach((l, i) => {
          const y = 50 + i * ((h - 100) / (LINES.length - 1))
          const ph = (t * 0.16 + i * 0.25) % 1
          const x = -120 + ph * (w + 240)
          const enc = x > lx && x < rx
          const s = enc ? sha256(l).slice(0, l.length) : l
          ctx.font = '600 12px ui-monospace, monospace'
          const tw = ctx.measureText(s).width
          ctx.fillStyle = enc ? alpha(p.accent, 0.14) : alpha(p.accent2, 0.12)
          rrect(ctx, x - tw / 2 - 8, y - 12, tw + 16, 24, 7)
          ctx.fill()
          mono(ctx, s, x, y, enc ? p.accent : p.text, 12)
        })
        lock(lx, p.accent, false)
        lock(rx, p.good, Math.sin(t * 2) > 0)
        text(ctx, 'encrypt', lx, h / 2 + 48, p.accent, 11, 'center', 700)
        text(ctx, 'decrypt', rx, h / 2 + 48, p.good, 11, 'center', 700)
        text(ctx, 'what an eavesdropper sees', w / 2, h - 14, p.muted, 10.5)
      }}
    />
  )
}
