import { useMemo, useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider, Segmented, Toggle } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { toyRounds, popcount, alpha, sha256 } from '../crypto'

const MODES = ['shared', 'rounds', 'avalanche', 'modes', 'keysize', 'aead'] as const
const S = 24
// a simple pixel-art padlock picture (0 = background, 1 = body, 2 = shackle, 3 = keyhole)
function picture(): number[] {
  const img = Array(S * S).fill(0)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (y >= 11 && y <= 21 && x >= 4 && x <= 19) img[y * S + x] = 1
    const dx = x - 11.5
    const dy = y - 10
    const r = Math.hypot(dx, dy)
    if (y <= 11 && r >= 4.5 && r <= 6.8 && y >= 3) img[y * S + x] = 2
    if (((x === 11 || x === 12) && y >= 14 && y <= 18) || (Math.hypot(x - 11.5, y - 14.5) < 2 && y < 16)) img[y * S + x] = 3
  }
  return img
}

export default function Symmetric({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'shared'
  const [flip, setFlip] = useState(5)
  const [bm, setBm] = useState<'ecb' | 'ctr'>('ecb')
  const [bitsK, setBitsK] = useState(56)
  const [tamper, setTamper] = useState(true)
  const img = useMemo(picture, [])

  return (
    <div>
      <Canvas
        height={410}
        deps={[mode, flip, bm, bitsK, tamper]}
        label="Symmetric encryption: a shared key, block cipher rounds, the avalanche effect, ECB versus counter mode, key sizes and authenticated encryption"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const bitRow = (v: number, x: number, y: number, cs: number, hl = 0, col = p.accent) => {
            for (let i = 0; i < 16; i++) {
              const b = (v >> (15 - i)) & 1
              const isHl = (hl >> (15 - i)) & 1
              ctx.fillStyle = b ? alpha(col, 0.8) : p.surface2
              ctx.fillRect(x + i * cs, y, cs - 2, cs - 2)
              if (isHl) {
                ctx.strokeStyle = p.bad
                ctx.lineWidth = 2
                ctx.strokeRect(x + i * cs - 1, y - 1, cs, cs)
              }
            }
          }
          if (mode === 'shared') {
            const ax = 90
            const bx = w - 90
            const y = h * 0.45
            const person = (x: number, n: string) => {
              ctx.fillStyle = p.surface2
              ctx.strokeStyle = p.accent2
              ctx.lineWidth = 2
              ctx.beginPath()
              ctx.arc(x, y - 30, 18, 0, Math.PI * 2)
              ctx.fill()
              ctx.stroke()
              rrect(ctx, x - 26, y - 8, 52, 40, 12)
              ctx.fill()
              ctx.stroke()
              text(ctx, n, x, y + 52, p.text, 12, 'center', 700)
              ctx.fillStyle = p.accent
              rrect(ctx, x - 18, y + 64, 36, 14, 4)
              ctx.fill()
              text(ctx, 'key K', x, y + 92, p.accent, 10, 'center', 700)
            }
            person(ax, 'Alice')
            person(bx, 'Bob')
            const f = (lt % 4) / 4
            const mx = ax + 50 + (bx - ax - 100) * f
            const plain = 'MEET AT NOON'
            const cipher = '7f 3a c9 1e 08 b2 54 e1 9d 42 6c a0'
            const enc = f > 0.12
            const dec = f > 0.88
            ctx.fillStyle = enc && !dec ? alpha(p.accent, 0.2) : p.surface
            ctx.strokeStyle = enc && !dec ? p.accent : p.border
            rrect(ctx, mx - 110, y - 20, 220, 36, 8)
            ctx.fill()
            ctx.stroke()
            mono(ctx, enc && !dec ? cipher.slice(0, 26) : plain, mx, y - 2, enc && !dec ? p.accent : p.text, 12)
            const ey = y + 120
            text(ctx, 'eavesdropper sees:', w / 2, ey, p.muted, 11, 'center', 700)
            mono(ctx, enc && !dec ? cipher : '…', w / 2, ey + 22, p.bad, 12)
            text(ctx, 'Symmetric encryption: the same secret key locks and unlocks. Fast enough to encrypt gigabytes per second (AES, ChaCha20).', w / 2, 34, p.text, 12.5, 'center', 650)
            text(ctx, 'The hard part: how did Alice and Bob agree on K without anyone overhearing? (chapter 4)', w / 2, h - 22, p.warn, 11.5, 'center', 650)
            return
          }
          if (mode === 'rounds' || mode === 'avalanche') {
            const key = 0x3a94
            const block = 0x4f21
            const flipped = block ^ (1 << (15 - flip))
            const a = toyRounds(block, key)
            const b = toyRounds(flipped, key)
            const cs = Math.min(26, (w - 280) / 16)
            const x0 = 160
            const shown = mode === 'rounds' ? Math.min(a.length, Math.floor(lt / 0.9) + 1) : a.length
            a.forEach((v, r) => {
              if (r >= shown) return
              const y = 40 + r * (mode === 'avalanche' ? 66 : 64)
              text(ctx, r === 0 ? 'plaintext block' : r === a.length - 1 ? 'ciphertext' : `after round ${r}`, x0 - 14, y + cs / 2, p.text, 11, 'right', 650)
              if (mode === 'avalanche') {
                bitRow(v, x0, y, cs, v ^ b[r])
                bitRow(b[r], x0, y + cs + 2, cs, v ^ b[r], p.accent2)
                mono(ctx, `${popcount(v ^ b[r])} bits differ`, x0 + 16 * cs + 14, y + cs, popcount(v ^ b[r]) > 5 ? p.bad : p.muted, 11, 'left')
              } else {
                bitRow(v, x0, y, cs)
                if (r > 0) mono(ctx, 'mix in key → S-boxes → shuffle bits', x0 + 16 * cs + 14, y + cs / 2, p.muted, 10, 'left')
              }
            })
            if (mode === 'rounds') text(ctx, 'A block cipher repeats simple rounds: XOR with round key (from K), substitute each 4-bit chunk via a lookup table, permute bits. AES does this 10–14 times on 128-bit blocks.', 20, h - 22, p.muted, 11, 'left')
            else text(ctx, 'Change one plaintext bit (slider): after a few rounds about half of all bits differ. That “avalanche” hides any relation between inputs and outputs. (Toy 16-bit cipher.)', 20, h - 22, p.muted, 11, 'left')
            return
          }
          if (mode === 'modes') {
            const sz = Math.min(h - 90, (w - 80) / 3)
            const cs = sz / S
            const pal = [p.surface2, p.accent, p.warn, p.text]
            const draw = (x0: number, f: (x: number, y: number) => string) => {
              for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
                ctx.fillStyle = f(x, y)
                ctx.fillRect(x0 + x * cs, 50 + y * cs, cs + 0.5, cs + 0.5)
              }
            }
            const colOf = (hexs: string) => `#${hexs.slice(0, 6)}`
            const cache = new Map<string, string>()
            const enc = (x: number, y: number) => {
              const bx = Math.floor(x / 4)
              const by = y
              const blk = [0, 1, 2, 3].map((i) => img[by * S + bx * 4 + i]).join('')
              const k = bm === 'ecb' ? blk : `${blk}|${bx}|${by}`
              if (!cache.has(k)) cache.set(k, colOf(sha256('key' + k)))
              return cache.get(k)!
            }
            draw(20, (x, y) => pal[img[y * S + x]])
            text(ctx, 'original image', 20 + sz / 2, 36, p.text, 12, 'center', 700)
            const prog = Math.min(1, lt / 2.5)
            draw(40 + sz, (x, y) => (y / S < prog ? enc(x, y) : p.surface2))
            text(ctx, bm === 'ecb' ? 'ECB mode: each block encrypted alone' : 'CTR / GCM: each block gets a unique counter', 40 + sz * 1.5, 36, bm === 'ecb' ? p.bad : p.good, 12, 'center', 700)
            const rx = 60 + sz * 2
            ;(bm === 'ecb'
              ? ['Identical plaintext blocks →', 'identical ciphertext blocks.', '', 'The padlock outline is still', 'visible even though every', 'block is “encrypted”.']
              : ['A nonce + counter makes every', 'block’s keystream different.', '', 'Same input pixels now look', 'like random noise: nothing', 'leaks.']
            ).forEach((l, i) => text(ctx, l, rx, 70 + i * 19, p.muted, 11, 'left'))
            text(ctx, 'How you use a cipher (its mode) matters as much as the cipher itself.', 20, h - 20, p.text, 12, 'left', 650)
            return
          }
          if (mode === 'keysize') {
            const rate = 1e12
            const L = 60
            const R = w - 30
            const T = 60
            const B = h - 90
            const sec = (b: number) => 2 ** (b - 1) / rate
            const human = (s: number) => {
              const u: [number, string][] = [[3.156e7 * 1e9, 'billion years'], [3.156e7 * 1e6, 'million years'], [3.156e7, 'years'], [86400, 'days'], [3600, 'hours'], [60, 'minutes'], [1, 'seconds']]
              if (s < 1) return 'under a second'
              for (const [v, n] of u) if (s >= v) return `${(s / v).toLocaleString(undefined, { maximumFractionDigits: s / v > 1e6 ? 0 : 1, notation: s / v > 1e6 ? 'scientific' : 'standard' })} ${n}`
              return `${s} s`
            }
            const X = (b: number) => L + ((b - 32) / (256 - 32)) * (R - L)
            const Y = (lg: number) => B - ((lg + 3) / 70) * (B - T)
            ctx.strokeStyle = p.axis
            ctx.beginPath()
            ctx.moveTo(L, T)
            ctx.lineTo(L, B)
            ctx.lineTo(R, B)
            ctx.stroke()
            ctx.strokeStyle = p.accent
            ctx.lineWidth = 2.5
            ctx.beginPath()
            for (let b = 32; b <= 256; b++) {
              const y = Y(Math.log10(sec(b)))
              if (b === 32) ctx.moveTo(X(b), y)
              else ctx.lineTo(X(b), Math.max(T, y))
            }
            ctx.stroke()
            const ageU = 4.35e17
            ctx.strokeStyle = p.warn
            ctx.setLineDash([5, 5])
            ctx.beginPath()
            ctx.moveTo(L, Y(Math.log10(ageU)))
            ctx.lineTo(R, Y(Math.log10(ageU)))
            ctx.stroke()
            ctx.setLineDash([])
            text(ctx, 'age of the universe', R, Y(Math.log10(ageU)) - 10, p.warn, 10.5, 'right', 700)
            ;[56, 128, 256].forEach((b) => {
              mono(ctx, `${b}`, X(b), B + 14, p.muted, 10)
            })
            glowDot(ctx, X(bitsK), Math.max(T, Y(Math.log10(sec(bitsK)))), 6, p.accent)
            text(ctx, `${bitsK}-bit key: 2^${bitsK} ≈ ${(2 ** bitsK).toExponential(1)} keys`, L, 24, p.text, 13, 'left', 750)
            text(ctx, `Average time to brute-force at a trillion guesses per second: ${human(sec(bitsK))}`, L, 44, bitsK >= 100 ? p.good : p.bad, 12, 'left', 700)
            text(ctx, 'key length (bits) →', R, B + 30, p.muted, 10, 'right')
            text(ctx, 'DES (56-bit) was cracked in 22 hours in 1999. Each extra bit doubles the work: AES-128 is already far beyond any computer, AES-256 adds margin.', 20, h - 22, p.muted, 11, 'left')
            return
          }
          // AEAD
          const f = (lt % 5) / 5
          const ax = 70
          const bx = w - 110
          const y = 120
          const pkt = ax + 60 + (bx - ax - 160) * Math.min(1, f * 1.3)
          ctx.fillStyle = p.surface2
          rrect(ctx, pkt - 10, y - 30, 250, 60, 10)
          ctx.fill()
          const hit = tamper && f > 0.35
          mono(ctx, 'nonce 9a1f…', pkt, y - 12, p.muted, 10.5, 'left')
          mono(ctx, hit ? 'ciphertext 7f3a c91f 08b2…' : 'ciphertext 7f3a c91e 08b2…', pkt, y + 6, hit ? p.bad : p.accent, 10.5, 'left')
          mono(ctx, 'tag  5c0e 77d1…', pkt + 150, y - 12, p.accent2, 10.5, 'left')
          if (tamper) {
            text(ctx, 'attacker', w / 2, y + 80, p.bad, 11, 'center', 700)
            if (f > 0.3 && f < 0.45) glowDot(ctx, w / 2, y + 30 + (1 - (f - 0.3) / 0.15) * 40, 5, p.bad)
            text(ctx, 'flips one bit: 1e → 1f', w / 2, y + 98, p.bad, 10.5, 'center')
          }
          text(ctx, 'Alice', ax, y, p.text, 12, 'center', 700)
          text(ctx, 'Bob', bx + 60, y, p.text, 12, 'center', 700)
          if (f > 0.78) {
            const ok = !tamper
            ctx.fillStyle = alpha(ok ? p.good : p.bad, 0.18)
            ctx.strokeStyle = ok ? p.good : p.bad
            rrect(ctx, bx - 120, y + 50, 240, 60, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, ok ? 'tag valid ✓ decrypt: “MEET AT NOON”' : 'tag mismatch ✗ message rejected', bx, y + 80, ok ? p.good : p.bad, 12, 'center', 750)
          }
          text(ctx, 'Encryption hides content but does not stop tampering. Authenticated encryption (AES-GCM, ChaCha20-Poly1305) adds a tag:', 20, h - 60, p.muted, 11.5, 'left')
          text(ctx, 'a cryptographic checksum computed with the key. Any change, even one bit, is detected and the whole message is rejected.', 20, h - 40, p.muted, 11.5, 'left')
        }}
      />
      {mode === 'avalanche' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Flip plaintext bit #" value={flip} min={0} max={15} step={1} onChange={setFlip} />
        </div>
      )}
      {mode === 'modes' && (
        <div className="border-t border-line px-4 py-4">
          <Segmented value={bm} onChange={(v) => { setBm(v); clock.restart() }} options={[{ value: 'ecb', label: 'ECB (insecure)' }, { value: 'ctr', label: 'CTR / GCM' }]} />
        </div>
      )}
      {mode === 'keysize' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Key length" value={bitsK} min={32} max={256} step={8} onChange={setBitsK} unit="bits" />
        </div>
      )}
      {mode === 'aead' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Attacker tampers in transit" checked={tamper} onChange={(v) => { setTamper(v); clock.restart() }} />
        </div>
      )}
    </div>
  )
}
