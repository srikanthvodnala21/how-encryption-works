import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock, phase } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { modpow, alpha, mix } from '../crypto'

const MODES = ['paint', 'clock', 'numbers', 'eve', 'mitm', 'curve'] as const
const PR = 23n
const G = 5n

export default function KeyExchange({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'paint'
  const [a, setA] = useState(6)
  const [b, setB] = useState(15)

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, a, b]}
        label="Diffie-Hellman key exchange: mixing paint, clock arithmetic, the real numbers, what an eavesdropper sees, a man-in-the-middle and elliptic curves"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const blob = (x: number, y: number, col: string, label: string, r = 22) => {
            ctx.fillStyle = col
            ctx.beginPath()
            ctx.arc(x, y, r, 0, Math.PI * 2)
            ctx.fill()
            ctx.strokeStyle = p.border
            ctx.stroke()
            text(ctx, label, x, y + r + 14, p.muted, 10.5)
          }
          if (mode === 'paint') {
            const common = '#f5d76e'
            const sa = '#e4572e'
            const sb = '#2e86ab'
            const ma = mix(common, sa, 0.5)
            const mb = mix(common, sb, 0.5)
            const fin = mix(mix(common, sa, 0.5), sb, 0.34)
            const ax = w * 0.15
            const bx = w * 0.85
            const ph = Math.min(4, Math.floor(lt / 1.6))
            text(ctx, 'Alice', ax, 30, p.text, 13, 'center', 750)
            text(ctx, 'Bob', bx, 30, p.text, 13, 'center', 750)
            text(ctx, 'public (Eve sees this)', w / 2, 30, p.bad, 12, 'center', 700)
            ctx.strokeStyle = alpha(p.bad, 0.4)
            ctx.setLineDash([5, 5])
            ctx.strokeRect(w * 0.32, 40, w * 0.36, h - 80)
            ctx.setLineDash([])
            blob(w / 2, 80, common, 'common paint (agreed openly)')
            blob(ax, 80, common, 'common')
            blob(bx, 80, common, 'common')
            if (ph >= 1) {
              blob(ax, 160, sa, 'secret colour (never sent)')
              blob(bx, 160, sb, 'secret colour (never sent)')
              blob(ax + 70, 160, ma, 'mixture')
              blob(bx - 70, 160, mb, 'mixture')
            }
            if (ph >= 2) {
              const f = Math.min(1, (lt - 3.2) / 1.4)
              blob(ax + 70 + (bx - 70 - ax - 70) * f, 250, ma, f < 1 ? '' : 'Alice’s mixture', 18)
              blob(bx - 70 - (bx - 70 - ax - 70) * f, 290, mb, f < 1 ? '' : 'Bob’s mixture', 18)
            }
            if (ph >= 3) {
              blob(ax, 350, fin, 'Bob’s mix + her secret')
              blob(bx, 350, fin, 'Alice’s mix + his secret')
              text(ctx, 'same colour!', w / 2, 350, p.good, 14, 'center', 800)
            }
            text(ctx, 'Unmixing paint is hard, so Eve can’t recover the secret colours from what she sees.', w / 2, h - 18, p.muted, 11.5)
            return
          }
          if (mode === 'clock') {
            const cx = w * 0.28
            const cy = h / 2 + 6
            const R = Math.min(140, h * 0.36)
            const n = 23
            for (let i = 0; i < n - 1; i++) {
              const ang = (i / (n - 1)) * Math.PI * 2 - Math.PI / 2
              text(ctx, String(i + 1), cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, p.muted, 11, 'center', 600)
            }
            const k = Math.min(22, Math.floor(lt * 2) + 1)
            const seq: number[] = []
            for (let e = 1; e <= k; e++) seq.push(Number(modpow(G, BigInt(e), PR)))
            ctx.strokeStyle = alpha(p.accent, 0.6)
            ctx.lineWidth = 1.5
            ctx.beginPath()
            seq.forEach((v, i) => {
              const ang = ((v - 1) / (n - 1)) * Math.PI * 2 - Math.PI / 2
              const x = cx + Math.cos(ang) * (R - 22)
              const y = cy + Math.sin(ang) * (R - 22)
              if (i) ctx.lineTo(x, y)
              else ctx.moveTo(x, y)
            })
            ctx.stroke()
            const last = seq[seq.length - 1]
            const ang = ((last - 1) / (n - 1)) * Math.PI * 2 - Math.PI / 2
            glowDot(ctx, cx + Math.cos(ang) * (R - 22), cy + Math.sin(ang) * (R - 22), 6, p.accent)
            text(ctx, `5^${k} mod 23 = ${last}`, cx, cy, p.text, 15, 'center', 800)
            const rx = w * 0.56
            text(ctx, 'Clock arithmetic (mod 23)', rx, 50, p.text, 15, 'left', 750)
            ;['Multiply by 5 again and again, wrapping', 'around a 23-hour clock. The results jump', 'around unpredictably:'].forEach((l, i) => text(ctx, l, rx, 82 + i * 19, p.muted, 11.5, 'left'))
            mono(ctx, seq.slice(0, 11).join(', '), rx, 150, p.accent, 12, 'left')
            mono(ctx, seq.slice(11).join(', '), rx, 170, p.accent, 12, 'left')
            ;['Going forward (5^x mod 23) is easy.', 'Going backward (which x gives 13?) is the', '“discrete logarithm”: with 600-digit numbers', 'nobody knows a fast way. That is our paint.'].forEach((l, i) => text(ctx, l, rx, 214 + i * 19, i === 0 ? p.good : p.muted, 11.5, 'left', i === 0 ? 700 : 500))
            return
          }
          if (mode === 'numbers' || mode === 'eve') {
            const A = modpow(G, BigInt(a), PR)
            const B = modpow(G, BigInt(b), PR)
            const sA = modpow(B, BigInt(a), PR)
            const sB = modpow(A, BigInt(b), PR)
            const ax = 30
            const bx = w - 30
            text(ctx, 'Alice', ax, 30, p.text, 13, 'left', 750)
            text(ctx, 'Bob', bx, 30, p.text, 13, 'right', 750)
            text(ctx, 'public', w / 2, 30, p.bad, 12, 'center', 700)
            mono(ctx, `p = 23, g = 5`, w / 2, 56, p.text, 13)
            const ph = mode === 'eve' ? 9 : lt
            if (ph > 0.5) {
              mono(ctx, `secret a = ${a}`, ax, 90, p.accent, 13, 'left')
              mono(ctx, `secret b = ${b}`, bx, 90, p.accent, 13, 'right')
            }
            if (ph > 1.5) {
              mono(ctx, `A = 5^${a} mod 23 = ${A}`, ax, 130, p.text, 13, 'left')
              mono(ctx, `B = 5^${b} mod 23 = ${B}`, bx, 130, p.text, 13, 'right')
            }
            if (ph > 2.5) {
              const f = phase(ph, 2.5, 3.5)
              glowDot(ctx, w * 0.25 + (w * 0.5) * f, 170, 5, p.accent2)
              glowDot(ctx, w * 0.75 - (w * 0.5) * f, 190, 5, p.accent2)
              mono(ctx, `A = ${A} →`, w / 2, 170, p.accent2, 12)
              mono(ctx, `← B = ${B}`, w / 2, 192, p.accent2, 12)
            }
            if (mode === 'numbers' && ph > 3.8) {
              mono(ctx, `s = B^a mod 23 = ${B}^${a} mod 23 = ${sA}`, ax, 240, p.good, 13, 'left')
              mono(ctx, `s = A^b mod 23 = ${A}^${b} mod 23 = ${sB}`, bx, 270, p.good, 13, 'right')
              text(ctx, `Both get ${sA}: (5^a)^b = (5^b)^a. That number becomes the key for symmetric encryption.`, w / 2, 320, p.good, 12.5, 'center', 700)
              text(ctx, 'Real Diffie-Hellman uses numbers with hundreds of digits (or elliptic curves, step 6).', w / 2, 344, p.muted, 11.5)
            }
            if (mode === 'eve') {
              text(ctx, `Eve knows p = 23, g = 5, A = ${A}, B = ${B}. She must find a with 5^a mod 23 = ${A}:`, 20, 240, p.bad, 12, 'left', 700)
              const k = Math.min(22, Math.floor(lt * 3) + 1)
              const found = [...Array(k)].findIndex((_, i) => modpow(G, BigInt(i + 1), PR) === A)
              const row = [...Array(k)].map((_, i) => `${i + 1}→${modpow(G, BigInt(i + 1), PR)}`)
              mono(ctx, row.slice(0, 11).join('  '), 20, 270, p.muted, 10.5, 'left')
              mono(ctx, row.slice(11).join('  '), 20, 290, p.muted, 10.5, 'left')
              if (found >= 0) text(ctx, `Found a = ${found + 1} after ${found + 1} tries: easy here, because p is tiny.`, 20, 320, p.warn, 12, 'left', 700)
              text(ctx, 'With a 2048-bit p there are more possibilities than atoms in the universe, and no known shortcut on normal computers.', 20, 348, p.muted, 11.5, 'left')
            }
            return
          }
          if (mode === 'mitm') {
            const xs = [w * 0.12, w * 0.5, w * 0.88]
            const names = ['Alice', 'Mallory (in the middle)', 'Bob']
            names.forEach((n, i) => {
              ctx.fillStyle = i === 1 ? alpha(p.bad, 0.15) : p.surface2
              ctx.strokeStyle = i === 1 ? p.bad : p.border
              rrect(ctx, xs[i] - 80, 30, 160, 40, 10)
              ctx.fill()
              ctx.stroke()
              text(ctx, n, xs[i], 50, i === 1 ? p.bad : p.text, 12, 'center', 750)
            })
            const msgs: [number, number, string, number][] = [
              [0, 1, 'A (Alice’s public value)', 0],
              [1, 2, 'M₁ (pretending to be Alice)', 1],
              [2, 1, 'B (Bob’s public value)', 2],
              [1, 0, 'M₂ (pretending to be Bob)', 3],
            ]
            msgs.forEach(([fr, to, l, i]) => {
              const y = 110 + i * 46
              const f = phase(lt, i * 0.9, i * 0.9 + 0.8)
              if (f <= 0) return
              ctx.strokeStyle = p.accent2
              ctx.lineWidth = 2
              ctx.beginPath()
              ctx.moveTo(xs[fr], y)
              ctx.lineTo(xs[fr] + (xs[to] - xs[fr]) * f, y)
              ctx.stroke()
              text(ctx, l, (xs[fr] + xs[to]) / 2, y - 10, p.text, 10.5, 'center', 600)
            })
            if (lt > 3.8) {
              text(ctx, 'key 1 (Alice ⇄ Mallory)', (xs[0] + xs[1]) / 2, 310, p.bad, 12, 'center', 750)
              text(ctx, 'key 2 (Mallory ⇄ Bob)', (xs[1] + xs[2]) / 2, 310, p.bad, 12, 'center', 750)
              text(ctx, 'Mallory decrypts, reads or changes, and re-encrypts everything. Neither side notices.', w / 2, 344, p.text, 12.5, 'center', 650)
              text(ctx, 'Fix: authenticate the exchange: the server signs its key share, and certificates prove whose key it is (chapters 5–6).', w / 2, 368, p.muted, 11.5)
            }
            return
          }
          // elliptic curve y^2 = x^3 - 2x + 2 over reals
          const cx = w * 0.32
          const cy = h / 2
          const sc = Math.min(60, h / 6.5)
          const X = (x: number) => cx + x * sc
          const Y = (y: number) => cy - y * sc
          ctx.strokeStyle = p.grid
          ctx.beginPath()
          ctx.moveTo(X(-3), Y(0))
          ctx.lineTo(X(3.6), Y(0))
          ctx.moveTo(X(0), Y(-3.2))
          ctx.lineTo(X(0), Y(3.2))
          ctx.stroke()
          const fy = (x: number) => x * x * x - 2 * x + 2
          ctx.strokeStyle = p.accent
          ctx.lineWidth = 2.5
          for (const sgn of [1, -1]) {
            ctx.beginPath()
            let started = false
            for (let x = -1.77; x <= 2.2; x += 0.005) {
              const v = fy(x)
              if (v < 0) continue
              const y = sgn * Math.sqrt(v)
              if (!started) {
                ctx.moveTo(X(x), Y(y))
                started = true
              } else ctx.lineTo(X(x), Y(y))
            }
            ctx.stroke()
          }
          // point addition P + Q
          const P1: [number, number] = [-1, Math.sqrt(fy(-1))]
          const Q1: [number, number] = [0.6 + 0.35 * Math.sin(lt * 0.6), 0]
          Q1[1] = Math.sqrt(fy(Q1[0]))
          const m = (Q1[1] - P1[1]) / (Q1[0] - P1[0])
          const x3 = m * m - P1[0] - Q1[0]
          const y3 = m * (P1[0] - x3) - P1[1]
          ctx.strokeStyle = p.accent2
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(X(-2.5), Y(P1[1] + m * (-2.5 - P1[0])))
          ctx.lineTo(X(3.4), Y(P1[1] + m * (3.4 - P1[0])))
          ctx.stroke()
          ctx.setLineDash([4, 4])
          ctx.beginPath()
          ctx.moveTo(X(x3), Y(-y3))
          ctx.lineTo(X(x3), Y(y3))
          ctx.stroke()
          ctx.setLineDash([])
          glowDot(ctx, X(P1[0]), Y(P1[1]), 5, p.text)
          text(ctx, 'P', X(P1[0]) - 12, Y(P1[1]) - 10, p.text, 12, 'center', 800)
          glowDot(ctx, X(Q1[0]), Y(Q1[1]), 5, p.text)
          text(ctx, 'Q', X(Q1[0]) + 4, Y(Q1[1]) - 14, p.text, 12, 'center', 800)
          glowDot(ctx, X(x3), Y(-y3), 4, p.muted)
          glowDot(ctx, X(x3), Y(y3), 6, p.good)
          text(ctx, 'P + Q', X(x3) + 12, Y(y3) + 4, p.good, 12, 'left', 800)
          const rx = w * 0.62
          text(ctx, 'Elliptic curves', rx, 50, p.text, 15, 'left', 750)
          ;['“Adding” two points: draw a line through', 'them, find the third crossing, flip it.', '', 'Adding a point to itself n times (n·P) is', 'fast; recovering n from n·P is hard. It is', 'the same trick as 5^a mod p, on a curve', 'over a finite field instead of the reals.', '', 'ECDH (X25519) gives the security of a', '3,072-bit classic key with only 256 bits:', 'used in TLS, Signal, SSH and WireGuard.'].forEach((l, i) => text(ctx, l, rx, 82 + i * 19, p.muted, 11.5, 'left'))
        }}
      />
      {(mode === 'numbers' || mode === 'eve') && (
        <div className="grid gap-4 border-t border-line px-4 py-4 sm:grid-cols-2">
          <Slider label="Alice’s secret a" value={a} min={2} max={21} step={1} onChange={(v) => { setA(v); clock.restart() }} />
          <Slider label="Bob’s secret b" value={b} min={2} max={21} step={1} onChange={(v) => { setB(v); clock.restart() }} />
        </div>
      )}
    </div>
  )
}
