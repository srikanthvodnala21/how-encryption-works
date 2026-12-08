import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Toggle } from '../../kit/controls'
import { useStepClock, phase } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha, sha256 } from '../crypto'

const MODES = ['server', 'keys', 'ratchet', 'verify', 'metadata', 'endpoints'] as const

export default function E2ee({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'server'
  const [e2e, setE2e] = useState(true)
  const [swap, setSwap] = useState(false)

  return (
    <div>
      <Canvas
        height={410}
        deps={[mode, e2e, swap]}
        label="End-to-end encrypted messaging: what the server can read, device keys, the ratchet, safety-number verification, metadata and endpoint security"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const phone = (x: number, y: number, name: string, col = p.accent2) => {
            ctx.fillStyle = p.surface2
            ctx.strokeStyle = col
            ctx.lineWidth = 2
            rrect(ctx, x - 34, y - 56, 68, 112, 12)
            ctx.fill()
            ctx.stroke()
            text(ctx, name, x, y + 74, p.text, 12, 'center', 750)
          }
          const server = (x: number, y: number) => {
            ctx.fillStyle = p.surface2
            ctx.strokeStyle = p.border
            ctx.lineWidth = 2
            for (let i = 0; i < 3; i++) {
              rrect(ctx, x - 50, y - 40 + i * 28, 100, 24, 5)
              ctx.fill()
              ctx.stroke()
            }
            text(ctx, 'messaging server', x, y + 60, p.text, 12, 'center', 750)
          }
          const ax = w * 0.12
          const bx = w * 0.88
          const sx = w / 2
          const y = 130
          if (mode === 'server') {
            phone(ax, y, 'Priya')
            phone(bx, y, 'Arjun')
            server(sx, y)
            const f = (lt % 4) / 4
            const toS = phase(f, 0.05, 0.45)
            const toB = phase(f, 0.55, 0.95)
            const x = f < 0.5 ? ax + (sx - ax) * toS : sx + (bx - sx) * toB
            glowDot(ctx, x, y, 6, e2e ? p.accent : p.warn)
            const plain = 'Dinner at 8? 🍛'
            const ct = sha256('dinner').slice(0, 24)
            ctx.fillStyle = alpha(e2e ? p.good : p.bad, 0.12)
            ctx.strokeStyle = e2e ? p.good : p.bad
            rrect(ctx, sx - 170, y + 90, 340, 64, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, 'what the server stores and could read or hand over:', sx, y + 108, p.muted, 10.5, 'center', 700)
            mono(ctx, e2e ? ct + '…' : plain, sx, y + 132, e2e ? p.good : p.bad, 13)
            text(ctx, e2e ? 'End-to-end: only the two phones hold the keys. The server just relays ciphertext.' : 'Encrypted in transit only (TLS to the server): the server decrypts, stores and re-encrypts.', w / 2, h - 50, e2e ? p.good : p.bad, 12.5, 'center', 700)
            text(ctx, 'Both are “encrypted”; the difference is who holds the keys.', w / 2, h - 28, p.muted, 11.5)
            return
          }
          if (mode === 'keys') {
            phone(ax, y, 'Priya')
            phone(bx, y, 'Arjun')
            server(sx, y)
            const items: [number, string, string][] = [
              [0.2, 'each phone creates its own key pair at install', p.accent],
              [1.2, 'uploads only the PUBLIC keys (identity key + one-time prekeys)', p.accent2],
              [2.4, 'Priya fetches Arjun’s public keys, runs Diffie-Hellman (X3DH)', p.c3],
              [3.6, '→ a shared secret only the two phones can compute', p.good],
            ]
            items.forEach(([t0, l, col], i) => {
              if (lt < t0) return
              text(ctx, l, w / 2, y + 120 + i * 24, col, 12, 'center', 650)
            })
            ;[ax, bx].forEach((x) => {
              ctx.fillStyle = p.accent
              rrect(ctx, x - 16, y - 30, 32, 12, 4)
              ctx.fill()
              text(ctx, 'private', x, y - 6, p.accent, 9.5, 'center', 700)
              ctx.fillStyle = p.accent2
              rrect(ctx, x - 16, y + 10, 32, 12, 4)
              ctx.fill()
              text(ctx, 'public', x, y + 34, p.accent2, 9.5, 'center', 700)
            })
            if (lt > 1.2) {
              const f = phase(lt, 1.2, 2.2)
              glowDot(ctx, ax + (sx - ax) * f, y + 16, 4, p.accent2)
              glowDot(ctx, bx - (bx - sx) * f, y + 16, 4, p.accent2)
            }
            if (lt > 2.4) {
              const f = phase(lt, 2.4, 3.4)
              glowDot(ctx, sx - (sx - ax) * f, y - 10, 4, p.accent2)
            }
            text(ctx, 'Works even if Arjun is offline: prekeys let Priya start the conversation asynchronously.', w / 2, h - 20, p.muted, 11.5)
            return
          }
          if (mode === 'ratchet') {
            const n = 8
            const k = Math.min(n, Math.floor(lt / 0.8) + 1)
            const cw = (w - 80) / n
            text(ctx, 'Double Ratchet: every message gets a fresh key, derived one-way from the previous one', 20, 30, p.text, 13, 'left', 750)
            for (let i = 0; i < k; i++) {
              const x = 40 + i * cw + cw / 2
              const keyHex = sha256('chain' + i).slice(0, 6)
              const compromised = i === 5 && lt > 6.5
              ctx.fillStyle = compromised ? alpha(p.bad, 0.25) : alpha(p.accent, 0.18)
              ctx.strokeStyle = compromised ? p.bad : p.accent
              rrect(ctx, x - cw / 2 + 6, 70, cw - 12, 50, 8)
              ctx.fill()
              ctx.stroke()
              mono(ctx, `key ${i + 1}`, x, 88, p.text, 11)
              mono(ctx, keyHex, x, 106, p.muted, 10)
              if (i < k - 1) text(ctx, '→', x + cw / 2, 95, p.muted, 14, 'center', 700)
              ctx.fillStyle = p.surface2
              rrect(ctx, x - cw / 2 + 6, 140, cw - 12, 34, 8)
              ctx.fill()
              text(ctx, `msg ${i + 1}`, x, 157, p.text, 10.5, 'center', 650)
              if (lt > 6.5) {
                const exposed = i === 5
                text(ctx, exposed ? 'exposed' : i < 5 ? 'safe (past)' : 'safe after next DH step', x, 196, exposed ? p.bad : p.good, 9.5, 'center', 700)
              }
            }
            if (lt > 6.5) {
              text(ctx, 'An attacker steals key 6. They can read message 6, but cannot run the one-way chain backwards (forward secrecy),', 20, 250, p.text, 12, 'left', 650)
              text(ctx, 'and new Diffie-Hellman exchanges mixed in with replies lock them out again (post-compromise security).', 20, 272, p.text, 12, 'left', 650)
            }
            text(ctx, 'The Signal Protocol (also used by WhatsApp and others) combines this hash ratchet with a Diffie-Hellman ratchet.', 20, h - 24, p.muted, 11, 'left')
            return
          }
          if (mode === 'verify') {
            phone(ax, y, 'Priya')
            phone(bx, y, 'Arjun')
            server(sx, y)
            const real = sha256('arjun-identity').slice(0, 20)
            const fake = sha256('attacker-identity').slice(0, 20)
            const shown = swap ? fake : real
            const fmt = (s: string) => s.match(/.{1,5}/g)!.map((x) => String(parseInt(x, 16) % 100000).padStart(5, '0')).join(' ')
            text(ctx, 'safety number on Priya’s phone', ax + 60, y + 108, p.muted, 10.5, 'left', 700)
            mono(ctx, fmt(shown), ax + 60, y + 130, swap ? p.bad : p.good, 13, 'left')
            text(ctx, 'safety number on Arjun’s phone', ax + 60, y + 168, p.muted, 10.5, 'left', 700)
            mono(ctx, fmt(real), ax + 60, y + 190, p.good, 13, 'left')
            if (swap) {
              text(ctx, 'The server handed Priya an attacker’s public key instead of Arjun’s.', w / 2, h - 50, p.bad, 12.5, 'center', 700)
              text(ctx, 'Comparing the numbers in person (or scanning the QR code) reveals the mismatch.', w / 2, h - 28, p.muted, 11.5)
            } else {
              text(ctx, 'The numbers match: Priya really has Arjun’s key, and no one is in the middle.', w / 2, h - 50, p.good, 12.5, 'center', 700)
              text(ctx, 'End-to-end encryption still relies on getting the right public key; verification closes that gap.', w / 2, h - 28, p.muted, 11.5)
            }
            return
          }
          if (mode === 'metadata') {
            const rows: [string, boolean][] = [
              ['message text, photos, voice notes', false],
              ['who you talk to', true],
              ['when, how often, from which IP address', true],
              ['message sizes', true],
              ['your contact list (unless designed to hide it)', true],
              ['group membership', true],
            ]
            text(ctx, 'What can the server still see with end-to-end encryption?', 20, 34, p.text, 13, 'left', 750)
            rows.forEach(([l, seen], i) => {
              if (lt < i * 0.4) return
              const yy = 66 + i * 40
              ctx.fillStyle = alpha(seen ? p.warn : p.good, 0.12)
              rrect(ctx, 20, yy, w - 40, 32, 8)
              ctx.fill()
              text(ctx, l, 36, yy + 16, p.text, 12, 'left', 650)
              text(ctx, seen ? 'often visible (metadata)' : 'hidden', w - 36, yy + 16, seen ? p.warn : p.good, 11.5, 'right', 750)
            })
            text(ctx, '“We kill people based on metadata” (a former NSA director, 2014). Some apps add sealed sender and minimal logging to reduce it.', 20, h - 22, p.muted, 11, 'left')
            return
          }
          // endpoints
          const threats: [string, string][] = [
            ['malware or spyware on the phone', 'reads messages after decryption'],
            ['someone who unlocks your phone', 'reads everything on screen'],
            ['unencrypted cloud backups', 'copies the chat history off the device'],
            ['screenshots, forwarding', 'the recipient can always share'],
          ]
          phone(w * 0.14, 150, 'your phone', p.good)
          text(ctx, 'decrypts', w * 0.14, 144, p.good, 10, 'center', 700)
          text(ctx, 'here', w * 0.14, 158, p.good, 10, 'center', 700)
          threats.forEach(([a, b], i) => {
            const yy = 50 + i * 66
            if (lt < i * 0.6) return
            ctx.fillStyle = alpha(p.bad, 0.1)
            ctx.strokeStyle = alpha(p.bad, 0.6)
            rrect(ctx, w * 0.3, yy, w * 0.66, 54, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, a, w * 0.3 + 16, yy + 20, p.text, 12, 'left', 700)
            text(ctx, b, w * 0.3 + 16, yy + 38, p.muted, 11, 'left')
          })
          text(ctx, 'Encryption protects data in transit and on servers. It cannot protect the endpoints: keep devices updated and locked, and enable encrypted backups.', 20, h - 22, p.muted, 11, 'left')
        }}
      />
      {mode === 'server' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="End-to-end encryption" checked={e2e} onChange={setE2e} />
        </div>
      )}
      {mode === 'verify' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Server secretly swaps Arjun’s key" checked={swap} onChange={setSwap} />
        </div>
      )}
    </div>
  )
}
