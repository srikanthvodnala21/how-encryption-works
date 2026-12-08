import { useMemo, useState } from 'react'
import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock, rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { ALPHA, caesar, vigenere, EN_FREQ, alpha } from '../crypto'

const MODES = ['caesar', 'brute', 'substitution', 'frequency', 'vigenere', 'otp'] as const
const MSG = 'ATTACK AT DAWN'
const DICKENS = 'IT WAS THE BEST OF TIMES IT WAS THE WORST OF TIMES IT WAS THE AGE OF WISDOM IT WAS THE AGE OF FOOLISHNESS IT WAS THE EPOCH OF BELIEF IT WAS THE EPOCH OF INCREDULITY IT WAS THE SEASON OF LIGHT IT WAS THE SEASON OF DARKNESS IT WAS THE SPRING OF HOPE IT WAS THE WINTER OF DESPAIR'
const ENG_ORDER = 'ETAOINSHRDLCUMWFGYPBVKJXQZ'

export default function Classic({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'caesar'
  const [shift, setShift] = useState(3)
  const perm = useMemo(() => {
    const R = rng(77)
    const a = ALPHA.split('')
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }, [])
  const sub = (s: string) => s.replace(/[A-Z]/g, (c) => perm[ALPHA.indexOf(c)])
  const cipherDickens = useMemo(() => sub(DICKENS), [perm])

  return (
    <div>
      <Canvas
        height={410}
        deps={[mode, shift]}
        label="Classic ciphers: Caesar shift, brute force, substitution, frequency analysis, Vigenère and the one-time pad"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const letters = (s: string, x: number, y: number, size: number, col: (i: number, c: string) => string, gap = size * 0.9) => {
            ;[...s].forEach((c, i) => mono(ctx, c, x + i * gap, y, col(i, c), size, 'left'))
          }
          if (mode === 'caesar') {
            const cx = w * 0.27
            const cy = h / 2
            const R1 = Math.min(150, h * 0.4)
            const R2 = R1 - 38
            const rot = -(shift / 26) * Math.PI * 2
            for (let i = 0; i < 26; i++) {
              const a = (i / 26) * Math.PI * 2 - Math.PI / 2
              text(ctx, ALPHA[i], cx + Math.cos(a) * R1, cy + Math.sin(a) * R1, p.text, 14, 'center', 700)
              const b = a + rot
              text(ctx, ALPHA[i], cx + Math.cos(b) * R2, cy + Math.sin(b) * R2, p.accent, 13, 'center', 700)
            }
            ctx.strokeStyle = p.border
            ctx.beginPath()
            ctx.arc(cx, cy, R1 - 19, 0, Math.PI * 2)
            ctx.stroke()
            ctx.strokeStyle = p.warn
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(cx, cy - R1 - 14)
            ctx.lineTo(cx, cy - R2 + 12)
            ctx.stroke()
            text(ctx, `shift ${shift}`, cx, cy, p.text, 16, 'center', 800)
            const rx = w * 0.55
            const k = Math.min(MSG.length, Math.floor(lt * 4))
            text(ctx, 'plaintext', rx, 70, p.muted, 11, 'left', 700)
            letters(MSG, rx, 100, 20, (i) => (i < k ? p.text : p.muted), 18)
            text(ctx, 'ciphertext', rx, 150, p.muted, 11, 'left', 700)
            letters(caesar(MSG, shift).slice(0, k), rx, 180, 20, () => p.accent, 18)
            ;['Julius Caesar shifted each letter 3 places.', 'The key is just the shift: a number 1–25.', 'Inner ring = what each outer letter becomes.'].forEach((l, i) => text(ctx, l, rx, 240 + i * 20, p.muted, 11.5, 'left'))
            return
          }
          if (mode === 'brute') {
            const ct = caesar(MSG, 7)
            text(ctx, `Intercepted: ${ct}`, 20, 30, p.text, 14, 'left', 750)
            const k = Math.min(25, Math.floor(lt * 5) + 1)
            const colW = (w - 40) / 3
            for (let s = 1; s <= k; s++) {
              const col = Math.floor((s - 1) / 9)
              const row = (s - 1) % 9
              const x = 20 + col * colW
              const y = 64 + row * 34
              const dec = caesar(ct, -s)
              const hit = s === 7
              if (hit) {
                ctx.fillStyle = alpha(p.good, 0.2)
                rrect(ctx, x - 6, y - 14, colW - 14, 28, 6)
                ctx.fill()
              }
              mono(ctx, `−${String(s).padStart(2, ' ')}  ${dec}`, x, y, hit ? p.good : p.muted, 12, 'left')
            }
            if (k >= 7) text(ctx, 'Only 25 possible keys: trying them all takes seconds by hand, microseconds by computer.', 20, h - 22, p.warn, 12, 'left', 700)
            return
          }
          if (mode === 'substitution') {
            const cw = Math.min(30, (w - 60) / 26)
            const x0 = (w - cw * 26) / 2
            ALPHA.split('').forEach((c, i) => {
              mono(ctx, c, x0 + i * cw + cw / 2, 50, p.text, 13)
              mono(ctx, '↓', x0 + i * cw + cw / 2, 72, p.muted, 11)
              const on = Math.floor(lt * 3) % 26 === i
              ctx.fillStyle = on ? alpha(p.accent, 0.3) : 'transparent'
              ctx.fillRect(x0 + i * cw + 2, 82, cw - 4, 22)
              mono(ctx, perm[i], x0 + i * cw + cw / 2, 94, p.accent, 13)
            })
            text(ctx, 'Key = a scrambled alphabet: 26! ≈ 4 × 10²⁶ possibilities. Far too many to brute-force by hand.', w / 2, 132, p.text, 12.5, 'center', 650)
            const lines = cipherDickens.match(/.{1,64}(\s|$)/g) ?? []
            lines.slice(0, 5).forEach((l, i) => mono(ctx, l, 30, 172 + i * 22, p.accent, 12, 'left'))
            text(ctx, '…yet substitution ciphers were broken routinely for centuries. Next step: how.', w / 2, h - 24, p.muted, 11.5)
            return
          }
          if (mode === 'frequency') {
            const counts = Array(26).fill(0)
            for (const c of cipherDickens) if (c >= 'A' && c <= 'Z') counts[ALPHA.indexOf(c)]++
            const total = counts.reduce((a, b) => a + b, 0)
            const L = 30
            const cw = (w - 60) / 26
            const T = 40
            const B = 150
            counts.forEach((n, i) => {
              const v = (n / total) * 100
              ctx.fillStyle = alpha(p.accent, 0.75)
              ctx.fillRect(L + i * cw + 2, B - (v / 14) * (B - T), cw / 2 - 2, (v / 14) * (B - T))
              ctx.fillStyle = alpha(p.accent2, 0.6)
              ctx.fillRect(L + i * cw + cw / 2, B - (EN_FREQ[i] / 14) * (B - T), cw / 2 - 2, (EN_FREQ[i] / 14) * (B - T))
              mono(ctx, ALPHA[i], L + i * cw + cw / 2, B + 12, p.muted, 10)
            })
            text(ctx, '■ ciphertext letter counts', L, 24, p.accent, 11, 'left', 700)
            text(ctx, '■ normal English', L + 200, 24, p.accent2, 11, 'left', 700)
            const order = counts.map((n, i) => [n, i] as const).sort((a, b) => b[0] - a[0]).map((x) => ALPHA[x[1]])
            const k = Math.min(14, Math.floor(lt / 0.6))
            const guess: Record<string, string> = {}
            for (let i = 0; i < k; i++) guess[order[i]] = ENG_ORDER[i]
            // fix-up with crib "THE" after some steps, like a real cryptanalyst would
            if (k >= 8) {
              ;['T', 'H', 'E', 'W', 'A', 'S', 'I', 'O', 'F'].forEach((pc) => (guess[perm[ALPHA.indexOf(pc)]] = pc))
            }
            const dec = cipherDickens.slice(0, 190).replace(/[A-Z]/g, (c) => guess[c] ?? '·')
            const truth = DICKENS.slice(0, 190)
            const lines = dec.match(/.{1,64}(\s|$)/g) ?? []
            let off = 0
            lines.slice(0, 3).forEach((l, li) => {
              ;[...l].forEach((c, i) => {
                const ok = c === truth[off + i]
                mono(ctx, c, 30 + i * 11.5, 200 + li * 24, c === '·' ? p.muted : ok ? p.good : p.bad, 13, 'left')
              })
              off += l.length
            })
            text(ctx, k < 8 ? `Step 1: map the most common cipher letters to E, T, A, O… (${k} guessed)` : 'Step 2: spot short words (“IT WAS THE”) and fix the rest. The message falls apart.', 30, 290, p.text, 12.5, 'left', 700)
            text(ctx, 'Frequency analysis was described by al-Kindi in the 9th century. Green = right, red = wrong, · = unknown.', 30, 316, p.muted, 11, 'left')
            return
          }
          if (mode === 'vigenere') {
            const key = 'LEMON'
            const pt = 'ATTACKATDAWN'
            const ct = vigenere(pt, key)
            const gap = Math.min(44, (w - 80) / pt.length)
            const x0 = 80
            const k = Math.min(pt.length, Math.floor(lt * 2.5) + 1)
            text(ctx, 'plain', x0 - 14, 80, p.muted, 11, 'right', 700)
            text(ctx, 'key', x0 - 14, 130, p.muted, 11, 'right', 700)
            text(ctx, 'cipher', x0 - 14, 180, p.muted, 11, 'right', 700)
            ;[...pt].forEach((c, i) => {
              const x = x0 + i * gap + gap / 2
              mono(ctx, c, x, 80, p.text, 18)
              mono(ctx, key[i % key.length], x, 130, p.accent2, 18)
              mono(ctx, `+${ALPHA.indexOf(key[i % key.length])}`, x, 150, p.muted, 9)
              if (i < k) mono(ctx, ct[i], x, 180, p.accent, 18)
            })
            text(ctx, 'Vigenère (1553): a repeating keyword, so each letter uses a different Caesar shift.', 20, 230, p.text, 12.5, 'left', 700)
            text(ctx, 'The two As at positions 1 and 4 become L and E; letter frequencies are smeared out.', 20, 252, p.muted, 11.5, 'left')
            text(ctx, '“Le chiffre indéchiffrable” lasted 300 years, until Babbage and Kasiski found the key length from repeats.', 20, 274, p.muted, 11.5, 'left')
            text(ctx, 'Lesson: any pattern in the key or the ciphertext eventually leaks.', 20, 306, p.warn, 12, 'left', 700)
            return
          }
          // one-time pad with XOR
          const msg = 'HI'
          const mb = [...msg].flatMap((c) => c.charCodeAt(0).toString(2).padStart(8, '0').split('').map(Number))
          const R = rng(Math.floor(lt / 4) + 1)
          const kb = mb.map(() => (R() < 0.5 ? 0 : 1))
          const cb = mb.map((b, i) => b ^ kb[i])
          const cs = Math.min(34, (w - 160) / 16)
          const x0 = 130
          const row = (y: number, label: string, bits: number[], col: string) => {
            text(ctx, label, x0 - 14, y + cs / 2, p.text, 12, 'right', 700)
            bits.forEach((b, i) => {
              ctx.fillStyle = b ? alpha(col, 0.75) : p.surface2
              ctx.fillRect(x0 + i * cs, y, cs - 3, cs - 3)
              mono(ctx, String(b), x0 + i * cs + cs / 2 - 1, y + cs / 2, b ? (p.dark ? '#000' : '#fff') : p.muted, 12)
            })
          }
          row(40, 'message “HI”', mb, p.text)
          row(40 + cs + 10, 'random key', kb, p.accent2)
          ctx.strokeStyle = p.border
          ctx.beginPath()
          ctx.moveTo(x0, 40 + 2 * cs + 16)
          ctx.lineTo(x0 + 16 * cs, 40 + 2 * cs + 16)
          ctx.stroke()
          row(40 + 2 * cs + 24, 'XOR = cipher', cb, p.accent)
          mono(ctx, 'XOR: 0⊕0=0  0⊕1=1  1⊕0=1  1⊕1=0     cipher ⊕ key = message again', x0, 40 + 3 * cs + 50, p.muted, 11, 'left')
          ;['One-time pad: a truly random key as long as the message, used once, then destroyed.', 'It is provably unbreakable: every possible message is equally likely. (A new key appears every 4 seconds.)', 'But the key must be shared in advance and never reused: reuse two pads and XOR of the ciphertexts reveals the XOR of the messages.', 'Modern ciphers keep the XOR idea but generate the key stream from a short key.'].forEach((l, i) => text(ctx, l, 20, 40 + 3 * cs + 90 + i * 22, i === 1 ? p.good : p.muted, 11.5, 'left'))
        }}
      />
      {mode === 'caesar' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Shift (the key)" value={shift} min={1} max={25} step={1} onChange={(v) => { setShift(v); clock.restart() }} />
        </div>
      )}
    </div>
  )
}
