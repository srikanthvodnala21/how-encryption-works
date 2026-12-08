/** Small, synchronous crypto helpers for the visualisations. Educational only: never use these for real security. */

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

/** SHA-256 of a UTF-8 string, returned as 64 hex characters. */
export function sha256(msg: string): string {
  const bytes = new TextEncoder().encode(msg)
  const l = bytes.length
  const nBlocks = Math.ceil((l + 9) / 64)
  const buf = new Uint8Array(nBlocks * 64)
  buf.set(bytes)
  buf[l] = 0x80
  const bits = l * 8
  const dv = new DataView(buf.buffer)
  dv.setUint32(buf.length - 4, bits >>> 0)
  dv.setUint32(buf.length - 8, Math.floor(bits / 2 ** 32))
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19])
  const W = new Uint32Array(64)
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n))
  for (let b = 0; b < nBlocks; b++) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(b * 64 + i * 4)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3)
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10)
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0
    }
    let [a, bb, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & bb) ^ (a & c) ^ (bb & c)
      const t2 = (S0 + maj) >>> 0
      h = g
      g = f
      f = e
      e = (d + t1) >>> 0
      d = c
      c = bb
      bb = a
      a = (t1 + t2) >>> 0
    }
    H[0] += a; H[1] += bb; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h
  }
  return [...H].map((x) => x.toString(16).padStart(8, '0')).join('')
}

export const hexToBits = (hex: string) => [...hex].flatMap((c) => parseInt(c, 16).toString(2).padStart(4, '0').split('').map(Number))

export function modpow(b: bigint, e: bigint, m: bigint): bigint {
  let r = 1n
  b %= m
  while (e > 0n) {
    if (e & 1n) r = (r * b) % m
    b = (b * b) % m
    e >>= 1n
  }
  return r
}
export function modinv(a: bigint, m: bigint): bigint {
  let [or, r] = [a, m]
  let [os, s] = [1n, 0n]
  while (r !== 0n) {
    const q = or / r
    ;[or, r] = [r, or - q * r]
    ;[os, s] = [s, os - q * s]
  }
  return ((os % m) + m) % m
}
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113]

export const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export const caesar = (s: string, k: number) => s.replace(/[A-Z]/g, (c) => ALPHA[(ALPHA.indexOf(c) + k + 26) % 26])
export function vigenere(s: string, key: string, dir = 1) {
  let j = 0
  return s.replace(/[A-Z]/g, (c) => {
    const k = ALPHA.indexOf(key[j++ % key.length])
    return ALPHA[(ALPHA.indexOf(c) + dir * k + 26) % 26]
  })
}
/** English letter frequencies (%) A–Z. */
export const EN_FREQ = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074]

const hex = (h: string): [number, number, number] => {
  const s = h.replace('#', '')
  const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)]
}
export function alpha(c: string, a: number) {
  const A = hex(c)
  return `rgba(${A[0]},${A[1]},${A[2]},${a})`
}
export function mix(a: string, b: string, t: number) {
  const A = hex(a)
  const B = hex(b)
  return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`
}

/** A toy 16-bit block cipher (4 rounds of S-box + bit permutation + key XOR) used only to illustrate diffusion. */
const SBOX = [0xe, 0x4, 0xd, 0x1, 0x2, 0xf, 0xb, 0x8, 0x3, 0xa, 0x6, 0xc, 0x5, 0x9, 0x0, 0x7]
export function toyRounds(block: number, key: number, rounds = 4): number[] {
  const states = [block]
  let s = block
  for (let r = 0; r < rounds; r++) {
    s ^= ((key << (r * 3)) | (key >>> (16 - r * 3))) & 0xffff
    s = SBOX[(s >> 12) & 15] << 12 | SBOX[(s >> 8) & 15] << 8 | SBOX[(s >> 4) & 15] << 4 | SBOX[s & 15]
    let pmt = 0
    for (let i = 0; i < 16; i++) if (s & (1 << i)) pmt |= 1 << ((i % 4) * 4 + Math.floor(i / 4))
    s = pmt
    states.push(s)
  }
  return states
}
export const popcount = (x: number) => x.toString(2).split('').filter((c) => c === '1').length
