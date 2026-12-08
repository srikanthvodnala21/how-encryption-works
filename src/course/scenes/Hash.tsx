import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider, Toggle } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { sha256, hexToBits, alpha } from '../crypto'

const MODES = ['fingerprint', 'avalanche', 'birthday', 'passwords', 'slow', 'integrity'] as const
const USERS: [string, string][] = [['asha', 'sunshine'], ['ravi', 'password123'], ['meera', 'sunshine'], ['john', 'Tr0ub4dor&3']]

export default function Hash({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'fingerprint'
  const [input, setInput] = useState('Hello, world!')
  const [people, setPeople] = useState(23)
  const [salted, setSalted] = useState(false)
  const [cost, setCost] = useState(10)
  const [tampered, setTampered] = useState(false)

  return (
    <div>
      <Canvas
        height={410}
        deps={[mode, input, people, salted, cost, tampered]}
        label="Cryptographic hashing: fingerprints of any input, the avalanche effect, the birthday paradox, salted password storage, slow hashes and file integrity"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const bitGrid = (hex: string, x0: number, y0: number, cs: number, other?: string) => {
            const b = hexToBits(hex)
            const o = other ? hexToBits(other) : null
            b.forEach((v, i) => {
              const diff = o && o[i] !== v
              ctx.fillStyle = diff ? alpha(p.bad, 0.85) : v ? alpha(p.accent, 0.75) : p.surface2
              ctx.fillRect(x0 + (i % 32) * cs, y0 + Math.floor(i / 32) * cs, cs - 1.5, cs - 1.5)
            })
          }
          if (mode === 'fingerprint') {
            const hsh = sha256(input)
            text(ctx, 'input (any length)', 20, 30, p.muted, 11, 'left', 700)
            const shown = input.length > 70 ? input.slice(0, 68) + '…' : input
            mono(ctx, `“${shown}”`, 20, 54, p.text, 13, 'left')
            const f = Math.min(1, lt / 1.2)
            ctx.fillStyle = alpha(p.accent2, 0.15)
            ctx.strokeStyle = p.accent2
            rrect(ctx, 20, 80, w - 40, 44, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, 'SHA-256: 64 rounds of mixing, shifting and adding', w / 2, 102, p.text, 12, 'center', 700)
            for (let i = 0; i < 6; i++) glowDot(ctx, 30 + ((lt * 0.7 + i / 6) % 1) * (w - 60), 124, 2.5, p.accent2)
            text(ctx, 'output: always 256 bits (64 hex characters)', 20, 150, p.muted, 11, 'left', 700)
            mono(ctx, hsh.slice(0, Math.round(64 * f)), 20, 172, p.accent, 13, 'left')
            const cs = Math.min(14, (w - 40) / 32)
            bitGrid(hsh, 20, 190, cs)
            ;['Same input → always the same hash. Type anything in the box below: one character changes everything.', 'It is one-way: you cannot run it backwards to recover the input, and finding two inputs with the same hash is infeasible.'].forEach((l, i) => text(ctx, l, 20, 190 + 8 * cs + 24 + i * 20, p.muted, 11, 'left'))
            return
          }
          if (mode === 'avalanche') {
            const a = 'transfer ₹1000 to Ravi'
            const b = 'transfer ₹9000 to Ravi'
            const ha = sha256(a)
            const hb = sha256(b)
            const diff = hexToBits(ha).filter((v, i) => v !== hexToBits(hb)[i]).length
            const cs = Math.min(14, (w - 60) / 32)
            mono(ctx, `“${a}”`, 20, 30, p.text, 12, 'left')
            mono(ctx, ha, 20, 50, p.accent, 11, 'left')
            bitGrid(ha, 20, 64, cs)
            mono(ctx, `“${b}”`, 20, 64 + 8 * cs + 26, p.text, 12, 'left')
            mono(ctx, hb, 20, 64 + 8 * cs + 46, p.accent, 11, 'left')
            bitGrid(hb, 20, 64 + 8 * cs + 60, cs, ha)
            text(ctx, `One character changed → ${diff} of 256 bits flipped (red), close to the ideal 128.`, 20, h - 30, p.bad, 12.5, 'left', 700)
            return
          }
          if (mode === 'birthday') {
            const prob = (n: number, d: number) => {
              let q = 1
              for (let i = 0; i < n; i++) q *= (d - i) / d
              return 1 - q
            }
            const P = prob(people, 365)
            const cols = 20
            const cs = Math.min(36, (w * 0.5) / cols)
            const R0 = (i: number) => ((i * 7919 + 13) * 2654435761) % 365
            const days = [...Array(people)].map((_, i) => R0(i))
            const dup = new Set(days.filter((d, i) => days.indexOf(d) !== i))
            days.forEach((d, i) => {
              const x = 30 + (i % cols) * cs
              const y = 40 + Math.floor(i / cols) * cs
              ctx.fillStyle = dup.has(d) ? p.bad : alpha(p.accent2, 0.6)
              ctx.beginPath()
              ctx.arc(x + cs / 2, y + cs / 2, cs * 0.38, 0, Math.PI * 2)
              ctx.fill()
            })
            const rx = w * 0.6
            text(ctx, `${people} people in a room`, rx, 60, p.text, 15, 'left', 750)
            text(ctx, `chance two share a birthday: ${(P * 100).toFixed(1)}%`, rx, 90, P > 0.5 ? p.bad : p.text, 13, 'left', 750)
            ;['Only 23 people give a 50% chance, far fewer', 'than 365. Collisions appear after about √N tries.', '', 'For an n-bit hash, collisions take ~2^(n/2)', 'tries. MD5 (128-bit) and SHA-1 have been broken;', 'SHA-256 needs ~2^128 tries: out of reach.', '', 'Red = a shared birthday in this sample.'].forEach((l, i) => text(ctx, l, rx, 130 + i * 19, p.muted, 11, 'left'))
            return
          }
          if (mode === 'passwords') {
            const y0 = 60
            text(ctx, 'user', 30, y0 - 20, p.muted, 11, 'left', 700)
            text(ctx, salted ? 'salt' : '', 120, y0 - 20, p.muted, 11, 'left', 700)
            text(ctx, salted ? 'stored: SHA-256(salt + password)' : 'stored: SHA-256(password)', salted ? 220 : 120, y0 - 20, p.muted, 11, 'left', 700)
            const breach = lt > 2
            USERS.forEach(([u, pw], i) => {
              const y = y0 + i * 40
              const salt = sha256(u + 'salt').slice(0, 8)
              const hv = sha256((salted ? salt : '') + pw)
              const dupe = !salted && USERS.some(([u2, p2]) => u2 !== u && p2 === pw)
              ctx.fillStyle = dupe && breach ? alpha(p.bad, 0.15) : 'transparent'
              ctx.fillRect(20, y - 14, w - 40, 30)
              mono(ctx, u, 30, y, p.text, 12, 'left')
              if (salted) mono(ctx, salt, 120, y, p.accent2, 11, 'left')
              mono(ctx, hv.slice(0, 40) + '…', salted ? 220 : 120, y, p.accent, 11, 'left')
              if (breach && !salted) {
                const cracked = pw === 'sunshine' || pw === 'password123'
                mono(ctx, cracked ? `= “${pw}” (rainbow table)` : 'not in table', w - 30, y, cracked ? p.bad : p.muted, 11, 'right')
              }
            })
            if (breach) {
              text(ctx, '⚠ the database leaks', 30, y0 + 4 * 40 + 10, p.bad, 13, 'left', 750)
              ;(salted
                ? ['Each user has a random salt, so identical passwords produce different hashes.', 'Precomputed rainbow tables are useless; attackers must attack each account separately.']
                : ['Never store passwords in plain text. But plain hashes are not enough either:', 'asha and meera have identical hashes, and common passwords are in precomputed tables.']
              ).forEach((l, i) => text(ctx, l, 30, y0 + 4 * 40 + 40 + i * 20, p.muted, 11.5, 'left'))
            }
            return
          }
          if (mode === 'slow') {
            const gpuFast = 1e10
            const perGuess = 2 ** cost
            const rate = gpuFast / perGuess / 1e3
            const space = 62 ** 8
            const secs = space / 2 / rate
            const human = (s: number) => (s < 60 ? `${s.toFixed(0)} seconds` : s < 3600 ? `${(s / 60).toFixed(0)} minutes` : s < 86400 * 2 ? `${(s / 3600).toFixed(1)} hours` : s < 3.156e7 * 2 ? `${(s / 86400).toFixed(0)} days` : `${(s / 3.156e7).toLocaleString(undefined, { maximumFractionDigits: 0 })} years`)
            text(ctx, `bcrypt-style cost factor ${cost}: each hash does 2^${cost} = ${perGuess.toLocaleString()} rounds`, 20, 34, p.text, 13, 'left', 750)
            const L = 40
            const bw = w - 300
            const rows: [string, number, string][] = [
              ['fast hash (SHA-256)', 1e10, 'guesses / s on one GPU'],
              [`slow hash, cost ${cost}`, rate, 'guesses / s on one GPU'],
            ]
            rows.forEach(([n, r, u], i) => {
              const y = 70 + i * 70
              text(ctx, n, L, y, p.text, 12, 'left', 700)
              const fr = Math.log10(r) / 10
              ctx.fillStyle = p.surface2
              rrect(ctx, L, y + 12, bw, 20, 6)
              ctx.fill()
              ctx.fillStyle = i ? p.good : p.bad
              rrect(ctx, L, y + 12, Math.max(4, bw * fr), 20, 6)
              ctx.fill()
              mono(ctx, `${r.toExponential(1)} ${u}`, L + Math.max(4, bw * fr) + 8, y + 22, p.text, 11, 'left')
            })
            const fastTime = space / 2 / 1e10
            text(ctx, 'Average time to guess a random 8-character password (a–z, A–Z, 0–9):', L, 230, p.muted, 11.5, 'left')
            text(ctx, `fast hash: ${human(fastTime)}`, L, 258, p.bad, 14, 'left', 750)
            text(ctx, `slow hash: ${human(secs)}`, L, 284, p.good, 14, 'left', 750)
            text(ctx, 'Your login waits a fraction of a second once; the attacker pays that price for every guess. Use bcrypt, scrypt or Argon2. (Estimates illustrative.)', L, h - 26, p.muted, 11, 'left')
            return
          }
          // integrity
          const file = tampered ? 'installer-v2.exe (modified by an attacker)' : 'installer-v2.exe'
          const official = sha256('installer-v2.exe')
          const actual = sha256(tampered ? 'installer-v2.exe+malware' : 'installer-v2.exe')
          const f = Math.min(1, lt / 2)
          text(ctx, 'Published on the official website:', 20, 40, p.muted, 11.5, 'left', 700)
          mono(ctx, `SHA-256 ${official}`, 20, 62, p.accent2, 11, 'left')
          text(ctx, `You downloaded: ${file}`, 20, 110, tampered ? p.bad : p.text, 12, 'left', 700)
          mono(ctx, `SHA-256 ${actual.slice(0, Math.round(64 * f))}`, 20, 132, p.accent, 11, 'left')
          if (f >= 1) {
            const ok = official === actual
            ctx.fillStyle = alpha(ok ? p.good : p.bad, 0.15)
            ctx.strokeStyle = ok ? p.good : p.bad
            rrect(ctx, 20, 160, w - 40, 50, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, ok ? '✓ hashes match: the file is exactly what was published' : '✗ hashes differ: do not run this file', w / 2, 185, ok ? p.good : p.bad, 14, 'center', 750)
          }
          ;['Hashes detect any change to data: downloads, backups, Git commits (each commit ID is a hash of its contents),', 'blockchains and digital signatures (which sign a hash of the document). A hash alone does not prove who made', 'the file, though: an attacker who controls the website can change both. Signatures solve that (chapter 5).'].forEach((l, i) => text(ctx, l, 20, 250 + i * 20, p.muted, 11.5, 'left'))
        }}
      />
      {mode === 'fingerprint' && (
        <div className="border-t border-line px-4 py-4">
          <label className="block text-sm text-muted">
            Type anything
            <input value={input} onChange={(e) => setInput(e.target.value)} className="mt-1.5 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 font-mono text-ink outline-none focus:border-accent" />
          </label>
        </div>
      )}
      {mode === 'birthday' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="People in the room" value={people} min={2} max={80} step={1} onChange={setPeople} />
        </div>
      )}
      {mode === 'passwords' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Add a unique salt per user" checked={salted} onChange={(v) => { setSalted(v); clock.restart() }} />
        </div>
      )}
      {mode === 'slow' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Cost factor" value={cost} min={4} max={16} step={1} onChange={setCost} />
        </div>
      )}
      {mode === 'integrity' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="File was tampered with" checked={tampered} onChange={(v) => { setTampered(v); clock.restart() }} />
        </div>
      )}
    </div>
  )
}
