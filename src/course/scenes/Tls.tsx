import { SeqScene, type StepMsg } from '../../kit/SeqScene'
import type { SceneProps } from '../../kit/types'

const ACTORS = [
  { name: 'Browser', sub: 'you' },
  { name: 'Eve', sub: 'on the café Wi-Fi' },
  { name: 'shop.example', sub: 'web server' },
]
const MSGS: StepMsg[] = [
  { s: 0, from: 0, to: 2, label: 'ClientHello: TLS 1.3, ciphers, X25519 key share, SNI = shop.example', color: 'c1' },
  { s: 1, from: 2, to: 0, label: 'ServerHello: its X25519 key share', color: 'c2' },
  { s: 1, from: 0, to: 0, label: 'both compute the shared secret → session keys', color: 'good', note: true },
  { s: 1, from: 2, to: 0, label: '🔒 Certificate + CertificateVerify (signature) + Finished', color: 'accent' },
  { s: 2, from: 0, to: 0, label: 'check chain: shop.example ← intermediate CA ← trusted root', color: 'warn', note: true },
  { s: 2, from: 0, to: 0, label: 'name matches, not expired, signature over the handshake valid ✓', color: 'good', note: true },
  { s: 3, from: 0, to: 2, label: '🔒 Finished', color: 'accent' },
  { s: 3, from: 0, to: 2, label: '🔒 GET /account  Cookie: session=…', color: 'accent' },
  { s: 3, from: 2, to: 0, label: '🔒 200 OK  (your order history)', color: 'accent' },
  { s: 4, from: 0, to: 2, label: 'TLS record: 17 03 03 01 3a 8f 9c 2e … (ciphertext)', color: 'accent' },
  { s: 4, from: 1, to: 1, label: 'sees IPs, “shop.example”, sizes, timing; not paths, cookies or content', color: 'bad', note: true },
]
const CA_ACTORS = [
  { name: 'shop.example', sub: 'server (ACME client)' },
  { name: 'Certificate Authority', sub: 'e.g. a free ACME CA' },
  { name: 'Browser', sub: 'trusts ~150 root CAs' },
]
const CA_MSGS: StepMsg[] = [
  { s: 5, from: 0, to: 1, label: 'I want a certificate for shop.example (here is my public key)', color: 'c1' },
  { s: 5, from: 1, to: 0, label: 'prove you control it: serve token at /.well-known/acme-challenge/…', color: 'c2' },
  { s: 5, from: 1, to: 0, label: 'HTTP GET the token from shop.example ✓', color: 'warn' },
  { s: 5, from: 1, to: 0, label: 'certificate: “this key belongs to shop.example”, signed by the CA (90 days)', color: 'good' },
  { s: 5, from: 1, to: 1, label: 'logged publicly in Certificate Transparency logs', color: 'accent', note: true },
  { s: 5, from: 0, to: 2, label: 'presents certificate in every handshake; browser verifies the CA’s signature', color: 'c1' },
]

const FOOT: Record<number, string> = {
  0: 'The browser offers what it supports and already sends its half of a Diffie-Hellman exchange, saving a round trip.',
  1: 'From here on everything is encrypted. The server proves it holds the certificate’s private key by signing the handshake.',
  2: 'This defeats the man-in-the-middle from chapter 4: Eve can’t produce a certificate for shop.example signed by a trusted CA.',
  3: 'The whole handshake took one round trip. Every record is protected with AES-GCM or ChaCha20-Poly1305 using the session keys.',
  4: 'HTTPS hides what you do on a site, not which site you visit (Encrypted Client Hello is starting to hide that too).',
}

/** TLS 1.3 handshake as a sequence diagram, plus how a certificate is issued. */
export default function Tls({ step }: SceneProps) {
  if (step === 5) {
    return (
      <SeqScene
        step={step}
        actors={CA_ACTORS}
        msgs={CA_MSGS}
        fresh={(s) => s === 5}
        label="Sequence diagram of a server obtaining a certificate from a certificate authority through domain validation"
        footer={<span className="text-xs text-muted">Certificate authorities vouch for “this public key belongs to this domain”. Browsers ship with a list of trusted roots; certificates chain up to one of them.</span>}
      />
    )
  }
  return (
    <SeqScene
      step={step}
      actors={ACTORS}
      msgs={MSGS}
      fresh={(s) => s === 4}
      label="Sequence diagram of a TLS 1.3 handshake between a browser and a web server, with an eavesdropper watching"
      footer={<span className="text-xs text-muted">{FOOT[step]}</span>}
    />
  )
}
