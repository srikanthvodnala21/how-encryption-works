import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider, Toggle } from '../../kit/controls'
import { useStepClock, phase } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { modpow, modinv, gcd, PRIMES, alpha, sha256 } from '../crypto'

const MODES = ['padlock', 'keygen', 'encrypt', 'sign', 'factor', 'quantum'] as const

function keys(p: number, q: number) {
  const n = p * q
  const phi = (p - 1) * (q - 1)
  let e = 17
  while (gcd(e, phi) !== 1) e += 2
  const d = Number(modinv(BigInt(e), BigInt(phi)))
  return { n, phi, e, d }
}

export default function Rsa({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'padlock'
  const [pi, setPi] = useState(7)
  const [qi, setQi] = useState(10)
  const [m, setM] = useState(42)
  const [tamper, setTamper] = useState(false)
  const P = PRIMES[pi]
  const Q = PRIMES[qi] === P ? PRIMES[qi + 1] : PRIMES[qi]
  const K = keys(P, Q)

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, pi, qi, m, tamper]}
        label="Public-key cryptography with RSA: open padlocks, key generation from two primes, encryption, digital signatures, factoring difficulty and the quantum threat"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const lock = (x: number, y: number, open: boolean, col: string, s = 1) => {
            ctx.strokeStyle = col
            ctx.lineWidth = 4 * s
            ctx.beginPath()
            ctx.arc(x, y - 14 * s - (open ? 8 * s : 0), 12 * s, Math.PI, 0)
            ctx.lineTo(x + 12 * s, y - 14 * s - (open ? 8 * s : 0) + (open ? 0 : 6 * s))
            ctx.stroke()
            ctx.fillStyle = col
            rrect(ctx, x - 18 * s, y - 12 * s, 36 * s, 28 * s, 5 * s)
            ctx.fill()
          }
          if (mode === 'padlock') {
            const bx = w * 0.82
            const ax = w * 0.18
            text(ctx, 'Bob', bx, 30, p.text, 13, 'center', 750)
            text(ctx, 'Alice (or anyone)', ax, 30, p.text, 13, 'center', 750)
            text(ctx, 'private key: the only key that opens them', bx, 200, p.accent, 10.5, 'center', 700)
            ctx.fillStyle = p.accent
            rrect(ctx, bx - 22, 160, 44, 18, 5)
            ctx.fill()
            for (let i = 0; i < 3; i++) lock(bx - 50 + i * 50, 100, true, p.accent2, 0.8)
            text(ctx, 'public key = open padlocks, handed out freely', bx, 134, p.accent2, 10.5, 'center', 700)
            const f = (lt % 6) / 6
            const travel = phase(f * 6, 0.5, 2)
            const back = phase(f * 6, 3, 4.5)
            const lx = bx + (ax - bx) * travel + (bx - ax) * back
            const closed = f * 6 > 2.4
            ctx.fillStyle = p.surface2
            rrect(ctx, lx - 40, 270, 80, 60, 8)
            ctx.fill()
            text(ctx, closed ? '' : '“meet at 7”', lx, 300, p.text, 11, 'center', 650)
            lock(lx, 266, !closed, closed ? p.warn : p.accent2, 0.9)
            if (closed && back > 0.98) {
              text(ctx, 'Bob opens it with his private key ✓', bx, 360, p.good, 12, 'center', 750)
            }
            text(ctx, 'Snapping a padlock shut needs no key; opening it does. Alice never needed a shared secret.', w / 2, h - 18, p.muted, 11.5)
            return
          }
          if (mode === 'keygen') {
            const rows: [string, string, string][] = [
              ['1. pick two secret primes', `p = ${P},  q = ${Q}`, p.accent],
              ['2. multiply: the modulus', `n = p × q = ${K.n}`, p.text],
              ['3. φ(n) = (p−1)(q−1)', `φ = ${P - 1} × ${Q - 1} = ${K.phi}`, p.muted],
              ['4. public exponent', `e = ${K.e}  (shares no factor with φ)`, p.text],
              ['5. private exponent', `d = e⁻¹ mod φ = ${K.d}`, p.accent],
            ]
            rows.forEach(([a, b, col], i) => {
              if (lt < i * 0.7) return
              const y = 50 + i * 48
              text(ctx, a, 30, y, p.muted, 11.5, 'left', 700)
              mono(ctx, b, 260, y, col, 14, 'left')
            })
            if (lt > 3.6) {
              ctx.fillStyle = alpha(p.accent2, 0.15)
              rrect(ctx, 30, 300, (w - 80) / 2, 60, 10)
              ctx.fill()
              text(ctx, `public key: (n = ${K.n}, e = ${K.e})`, 30 + (w - 80) / 4, 330, p.accent2, 13, 'center', 750)
              ctx.fillStyle = alpha(p.accent, 0.15)
              rrect(ctx, 50 + (w - 80) / 2, 300, (w - 80) / 2, 60, 10)
              ctx.fill()
              text(ctx, `private key: d = ${K.d} (keep p, q secret)`, 50 + (w * 3 - 240) / 4, 330, p.accent, 13, 'center', 750)
            }
            text(ctx, 'Anyone who can factor n back into p and q can compute d. Real keys use primes with ~300 digits each.', 30, h - 18, p.muted, 11, 'left')
            return
          }
          if (mode === 'encrypt') {
            const mm = Math.min(m, K.n - 1)
            const c = Number(modpow(BigInt(mm), BigInt(K.e), BigInt(K.n)))
            const back = Number(modpow(BigInt(c), BigInt(K.d), BigInt(K.n)))
            const f = phase(lt, 0.3, 1.6)
            const g = phase(lt, 2, 3.3)
            text(ctx, `Alice encrypts with Bob’s public key (n = ${K.n}, e = ${K.e})`, 30, 40, p.text, 13, 'left', 750)
            mono(ctx, `c = m^e mod n = ${mm}^${K.e} mod ${K.n} = ${f > 0.99 ? c : '…'}`, 30, 74, p.accent2, 14, 'left')
            glowDot(ctx, 30 + (w - 60) * f, 110, 5, p.accent2)
            text(ctx, `Bob decrypts with his private key d = ${K.d}`, 30, 160, p.text, 13, 'left', 750)
            mono(ctx, `m = c^d mod n = ${c}^${K.d} mod ${K.n} = ${g > 0.99 ? back : '…'}`, 30, 194, p.accent, 14, 'left')
            if (g > 0.99) text(ctx, back === mm ? `✓ recovered ${back}: the exponents e and d undo each other` : '', 30, 230, p.good, 12.5, 'left', 700)
            ;['Raising to e scrambles the number around the “clock” of size n; raising to d brings it back, but only if you know d.', 'In practice RSA encrypts only a random symmetric key (or signs), with padding (OAEP) so equal messages don’t give', 'equal ciphertexts. Today most key exchange uses (EC)Diffie-Hellman; RSA remains common for signatures and certificates.'].forEach((l, i) => text(ctx, l, 30, 290 + i * 20, p.muted, 11, 'left'))
            return
          }
          if (mode === 'sign') {
            const docs = { a: 'Pay Ravi ₹500', b: 'Pay Ravi ₹50,000' }
            const hv = parseInt(sha256(docs.a).slice(0, 6), 16) % K.n
            const sig = Number(modpow(BigInt(hv), BigInt(K.d), BigInt(K.n)))
            const recv = tamper ? docs.b : docs.a
            const hv2 = parseInt(sha256(recv).slice(0, 6), 16) % K.n
            const check = Number(modpow(BigInt(sig), BigInt(K.e), BigInt(K.n)))
            const ok = check === hv2
            text(ctx, 'Bob signs with his PRIVATE key', 30, 36, p.text, 13, 'left', 750)
            mono(ctx, `document: “${docs.a}”`, 30, 62, p.text, 12, 'left')
            mono(ctx, `hash → ${hv}   signature = hash^d mod n = ${sig}`, 30, 86, p.accent, 12, 'left')
            const f = phase(lt, 0.6, 1.8)
            glowDot(ctx, 30 + (w - 60) * f, 116, 5, tamper && f > 0.5 ? p.bad : p.accent2)
            if (tamper) text(ctx, 'attacker changes the document in transit', w / 2, 136, p.bad, 11, 'center', 700)
            if (lt > 2) {
              text(ctx, 'Anyone verifies with Bob’s PUBLIC key', 30, 176, p.text, 13, 'left', 750)
              mono(ctx, `received: “${recv}”   its hash → ${hv2}`, 30, 202, tamper ? p.bad : p.text, 12, 'left')
              mono(ctx, `signature^e mod n = ${check}`, 30, 226, p.text, 12, 'left')
              ctx.fillStyle = alpha(ok ? p.good : p.bad, 0.15)
              ctx.strokeStyle = ok ? p.good : p.bad
              rrect(ctx, 30, 246, w - 60, 44, 10)
              ctx.fill()
              ctx.stroke()
              text(ctx, ok ? '✓ match: signed by Bob’s key and unchanged' : '✗ mismatch: forged or altered', w / 2, 268, ok ? p.good : p.bad, 13, 'center', 750)
            }
            text(ctx, 'Signatures prove who signed and that nothing changed. They protect software updates, certificates, Git commits, payments and passports.', 30, h - 22, p.muted, 11, 'left')
            return
          }
          if (mode === 'factor') {
            const L = 70
            const R = w * 0.62
            const T = 40
            const B = h - 60
            const pts: [number, number, string][] = [[129, 1994, 'RSA-129'], [155, 1999, 'RSA-155 (512-bit)'], [200, 2005, 'RSA-200'], [232, 2009, 'RSA-768'], [240, 2019, 'RSA-240'], [250, 2020, 'RSA-250 (829-bit)']]
            const X = (y: number) => L + ((y - 1990) / 40) * (R - L)
            const Y = (d: number) => B - ((d - 100) / 550) * (B - T)
            ctx.strokeStyle = p.axis
            ctx.beginPath()
            ctx.moveTo(L, T)
            ctx.lineTo(L, B)
            ctx.lineTo(R, B)
            ctx.stroke()
            for (let y = 1990; y <= 2030; y += 10) mono(ctx, String(y), X(y), B + 14, p.muted, 10)
            ;[100, 200, 300, 400, 500, 600].forEach((d) => mono(ctx, `${d}`, L - 8, Y(d), p.muted, 10, 'right'))
            text(ctx, 'decimal digits of n', L, T - 14, p.muted, 10, 'left')
            const k = Math.min(pts.length, Math.floor(lt * 2) + 1)
            pts.slice(0, k).forEach(([d, y, n]) => {
              glowDot(ctx, X(y), Y(d), 5, p.bad)
              text(ctx, n, X(y) + 8, Y(d) + (n === 'RSA-240' ? 14 : -8), p.bad, 10, 'left', 650)
            })
            ctx.strokeStyle = p.good
            ctx.setLineDash([6, 5])
            ctx.beginPath()
            ctx.moveTo(L, Y(617))
            ctx.lineTo(R, Y(617))
            ctx.stroke()
            ctx.setLineDash([])
            text(ctx, 'RSA-2048 (617 digits): today’s standard', L + 6, Y(617) - 10, p.good, 11, 'left', 700)
            const rx = w * 0.66
            ;['Factoring records (red) creep up slowly:', 'RSA-250 took about 2,700 CPU-core-years', 'in 2020.', '', 'Each extra digit makes it much harder.', '2048-bit RSA is far out of reach for', 'classical computers.', '', 'Multiplying p × q: microseconds.', 'Undoing it: centuries.'].forEach((l, i) => text(ctx, l, rx, 56 + i * 19, i >= 8 ? p.accent : p.muted, 11.5, 'left', i >= 8 ? 700 : 500))
            return
          }
          // quantum
          const cols: [string, string, string, boolean][] = [
            ['AES-256 / SHA-256', 'symmetric & hashes', 'Grover’s algorithm halves the effective bits → 128-bit security remains', true],
            ['RSA, Diffie-Hellman, ECC', 'public-key', 'Shor’s algorithm on a large quantum computer would break them outright', false],
            ['ML-KEM, ML-DSA (2024 NIST standards)', 'post-quantum', 'based on lattice problems believed hard even for quantum computers', true],
          ]
          cols.forEach(([n, s, d, ok], i) => {
            const y = 40 + i * 92
            ctx.fillStyle = alpha(ok ? p.good : p.bad, 0.12)
            ctx.strokeStyle = ok ? p.good : p.bad
            ctx.lineWidth = 1.5
            rrect(ctx, 30, y, w - 60, 76, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, n, 48, y + 22, p.text, 13, 'left', 750)
            text(ctx, s, w - 48, y + 22, ok ? p.good : p.bad, 11, 'right', 700)
            text(ctx, d, 48, y + 50, p.muted, 11.5, 'left')
          })
          text(ctx, '“Harvest now, decrypt later”: data recorded today could be decrypted once such machines exist, so browsers and messengers already', 30, h - 46, p.warn, 11, 'left', 650)
          text(ctx, 'combine X25519 with ML-KEM (hybrid key exchange). No quantum computer can break real-size keys today.', 30, h - 26, p.muted, 11, 'left')
        }}
      />
      {(mode === 'keygen' || mode === 'encrypt') && (
        <div className="grid gap-4 border-t border-line px-4 py-4 sm:grid-cols-3">
          <Slider label="prime p" value={pi} min={0} max={PRIMES.length - 2} step={1} onChange={(v) => { setPi(v); clock.restart() }} format={(v) => String(PRIMES[v])} />
          <Slider label="prime q" value={qi} min={0} max={PRIMES.length - 2} step={1} onChange={(v) => { setQi(v); clock.restart() }} format={(v) => String(PRIMES[v])} />
          {mode === 'encrypt' && <Slider label="message m (a number < n)" value={m} min={2} max={200} step={1} onChange={(v) => { setM(v); clock.restart() }} />}
        </div>
      )}
      {mode === 'sign' && (
        <div className="flex flex-wrap items-center gap-5 border-t border-line px-4 py-4">
          <Toggle label="Attacker alters the document" checked={tamper} onChange={(v) => { setTamper(v); clock.restart() }} />
        </div>
      )}
    </div>
  )
}
