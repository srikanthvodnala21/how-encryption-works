import { lazy } from 'react'
import type { Course } from '../kit/types'

export const COURSE: Course = {
  id: 'how-encryption-works',
  title: 'How Encryption Works',
  highlight: 'Encryption',
  tagline: 'From Caesar’s cipher to HTTPS and end-to-end messaging: the ideas behind modern cryptography, animated and interactive.',
  intro: 'Seven chapters that take you from breaking ancient ciphers to understanding the padlock in your browser. Crack a substitution cipher with letter frequencies, watch the avalanche effect, hash anything you type with real SHA-256, agree on a secret in public with Diffie-Hellman, build a working RSA key pair and follow a TLS handshake.',
  heroScene: lazy(() => import('./scenes/Hero')),
  heroCaption: 'Messages are scrambled into ciphertext for the journey and unlocked only by the intended recipient.',
  disclaimer: 'Educational demonstrations only. The toy ciphers and small keys shown here are deliberately insecure; use well-reviewed libraries and standard protocols for real systems.',
  facts: [{ value: '7', label: 'chapters' }, { value: 'real', label: 'SHA-256 & RSA maths' }],
  chapters: [
    {
      id: 'classic-ciphers',
      tag: 'HISTORY',
      title: 'Classic Ciphers and How They Were Broken',
      summary: 'Caesar, brute force, substitution, frequency analysis, Vigenère and the unbreakable one-time pad.',
      minutes: 9,
      sceneTitle: '2,000 years of secret writing',
      sceneHint: 'Turn the Caesar wheel; watch the frequency attack',
      scene: lazy(() => import('./scenes/Classic')),
      steps: [
        { title: 'The Caesar cipher', body: 'Shift every letter by a fixed amount: with shift 3, A→D, B→E… “ATTACK AT DAWN” becomes “DWWDFN DW GDZQ”. The **key** is the shift. Turn the wheel with the slider.' },
        { title: 'Brute force', body: 'There are only **25 possible keys**. An attacker simply tries them all; one line reads as English. A good cipher needs a **key space** far too large to search.' },
        { title: 'Substitution: 4 × 10²⁶ keys', body: 'Replace each letter with another from a **scrambled alphabet**. That gives 26! ≈ 4 × 10²⁶ keys: brute force is hopeless. Surely that is secure?' },
        { title: 'Frequency analysis', body: 'No: in English, **E, T, A, O** are the most common letters, and the ciphertext keeps those statistics. Map the most frequent cipher letters to E, T, A… then fix short words like “THE”. Watch the message emerge.' },
        { title: 'Vigenère: many shifts', body: 'Use a keyword, so each letter gets a different shift. Frequencies blur and it resisted attack for 300 years, until the repeating key was spotted. **Any pattern leaks.**' },
        { title: 'The one-time pad', body: 'XOR the message with a **truly random key as long as the message**, used once. This is **provably unbreakable**, but sharing and never reusing such keys is impractical. Modern ciphers approximate it with short keys.' },
      ],
      deepDive: `**Kerckhoffs's principle** (1883): a cipher must stay secure even if everything about it except the key is public. Modern cryptography follows this. Algorithms like AES are published and studied by thousands of researchers, and security rests on the key alone. "Security through obscurity" (secret algorithms) has failed again and again.

**Two lessons from history**:

**Key space**: Caesar has 25 keys, DES has 2⁵⁶, AES-128 has 2¹²⁸. Brute force must be impossible.
**Structure leaks**: substitution ciphers preserve letter statistics; Vigenère repeats its key; ECB mode repeats blocks (next chapter). Strong ciphers make ciphertext look statistically random.

**Enigma** (WWII) was a rotor machine with an enormous key space, but procedural mistakes, known phrases ("cribs") and the work of Polish and British codebreakers, using early electromechanical computers (the Bomba and the Bombe), broke it regularly. Turing's work at Bletchley Park fed into the birth of computing itself.

**The one-time pad** (Vernam 1917; proven perfectly secure by Shannon in 1949) is information-theoretically secure: the ciphertext carries no information about the message, given a truly random, never-reused key. It was used on the Moscow–Washington hotline. Its weakness is key distribution, and reuse is fatal, as the Venona project showed when it exploited reused Soviet pads.

**Modern stream ciphers** such as ChaCha20 generate a pseudo-random keystream from a 256-bit key and a nonce, then XOR it with the data: a "computational" one-time pad. The nonce must never repeat for the same key.`,
      keyPoints: [
        'A cipher needs a **huge key space** so brute force is impossible.',
        'Simple ciphers keep **patterns** (letter frequencies) that give them away.',
        '**Kerckhoffs’s principle**: everything may be public except the key.',
        'The **one-time pad** is perfect but impractical; modern ciphers approximate it.',
      ],
      quiz: [
        { q: 'Why is a Caesar cipher easy to break?', options: ['It uses numbers', 'There are only 25 possible keys to try', 'It needs a computer', 'It changes every letter differently'], answer: 1, explain: 'An attacker can simply try every shift.' },
        { q: 'What makes frequency analysis work against substitution ciphers?', options: ['The key is short', 'Each plaintext letter always maps to the same cipher letter, so letter frequencies survive', 'Computers are fast', 'The alphabet is public'], answer: 1, explain: 'The cipher hides letter identities but not their statistics.' },
        { q: 'What breaks the one-time pad’s perfect security?', options: ['Using XOR', 'Reusing the key or using a non-random key', 'Long messages', 'Sending it by radio'], answer: 1, explain: 'Reuse lets attackers combine ciphertexts and cancel the key.' },
      ],
    },
    {
      id: 'symmetric',
      tag: 'AES',
      title: 'Symmetric Encryption: AES and Friends',
      summary: 'One shared key, block-cipher rounds, the avalanche effect, modes of operation, key length and authenticated encryption.',
      minutes: 10,
      sceneTitle: 'Scrambling with a shared key',
      sceneHint: 'Flip input bits; compare ECB and CTR on the picture',
      scene: lazy(() => import('./scenes/Symmetric')),
      steps: [
        { title: 'One shared secret key', body: 'With **symmetric encryption** the same key encrypts and decrypts. Alice’s message travels as gibberish; Bob turns it back. It is extremely fast: phones encrypt storage and every web connection this way.' },
        { title: 'Rounds of confusion and diffusion', body: 'A block cipher like **AES** repeats a simple **round** many times: mix in part of the key, substitute chunks through a lookup table (S-box), shuffle bits. Watch a toy 16-bit block go through 4 rounds.' },
        { title: 'The avalanche effect', body: 'Flip **one** input bit with the slider. After a few rounds about **half the output bits** change (red outlines). Similar inputs give unrelated outputs, so patterns can’t leak.' },
        { title: 'Modes: why ECB is broken', body: 'Messages are longer than one block. **ECB** encrypts each block independently, so identical blocks give identical ciphertext and the picture’s outline survives. **CTR/GCM** add a unique counter per block and the result looks random. Switch modes.' },
        { title: 'Key length', body: 'Each extra bit **doubles** the work. 56-bit DES fell to brute force in 1999. **AES-128** has 3.4 × 10³⁸ keys: at a trillion guesses per second that takes ~10¹⁹ years, far longer than the age of the universe. Slide the key length.' },
        { title: 'Authenticated encryption', body: 'Encryption alone doesn’t stop tampering: flipping ciphertext bits can flip plaintext bits. **AES-GCM** and **ChaCha20-Poly1305** add an **authentication tag**; any change is detected and the message is rejected. Toggle the attacker.' },
      ],
      deepDive: `**AES** (Rijndael, standardised in 2001) is a 128-bit block cipher with 128-, 192- or 256-bit keys and 10, 12 or 14 rounds. Each round applies **SubBytes** (a non-linear S-box), **ShiftRows**, **MixColumns** (linear mixing across bytes) and **AddRoundKey**. Shannon's goals are **confusion** (complex key–ciphertext relationship) and **diffusion** (each input bit affects many output bits). Most CPUs have **AES-NI** instructions that encrypt at many gigabytes per second. **ChaCha20** is a fast software alternative, popular on phones without AES hardware.

**Modes of operation**:

**ECB**: never use it for real data.
**CBC**: chains blocks with an IV; historically common, but fragile (padding-oracle attacks).
**CTR**: turns the block cipher into a stream cipher; parallelisable.
**GCM**: CTR encryption + a GHASH authentication tag, which makes it an **AEAD** (Authenticated Encryption with Associated Data).

**Nonces**: AEAD schemes need a unique nonce per message under a key. Reusing a GCM nonce can leak the authentication key and the XOR of the plaintexts. Libraries handle this when used correctly; misuse-resistant variants exist (AES-GCM-SIV).

**Key sizes**: 128 bits is beyond brute force for classical computers. Grover's quantum algorithm would square-root the search, so 256-bit keys keep a 128-bit margin.

**Where keys come from**: random number generators (the OS CSPRNG), key exchange (chapter 4), or a password run through a slow key-derivation function such as Argon2 or PBKDF2 (chapter 3).

**Practical rule**: never invent your own cryptography. Use a high-level library (libsodium, Tink, your platform's crypto API) with authenticated encryption by default.`,
      keyPoints: [
        'Symmetric = **one shared key**; fast enough for everything (AES, ChaCha20).',
        'Rounds of substitution + permutation create the **avalanche effect**.',
        '**ECB** leaks patterns; use **CTR/GCM** with unique nonces.',
        '**Authenticated encryption** detects tampering; 128+-bit keys defeat brute force.',
      ],
      quiz: [
        { q: 'What does the avalanche effect mean?', options: ['Encryption gets slower over time', 'Changing one input bit changes about half the output bits', 'Keys expire', 'Large files encrypt faster'], answer: 1, explain: 'Small input changes cause big, unpredictable output changes.' },
        { q: 'Why does ECB mode leak information?', options: ['It uses a short key', 'Identical plaintext blocks produce identical ciphertext blocks', 'It has no rounds', 'It encrypts twice'], answer: 1, explain: 'Repeated patterns in the input show up in the output.' },
        { q: 'What does the tag in AES-GCM provide?', options: ['Compression', 'Integrity/authenticity: tampering is detected', 'A longer key', 'Faster decryption'], answer: 1, explain: 'The tag verifies the ciphertext hasn’t been modified.' },
      ],
    },
    {
      id: 'hashing',
      tag: 'HASH',
      title: 'Hash Functions: Digital Fingerprints',
      summary: 'One-way fingerprints, the avalanche effect, collisions and birthdays, password storage, slow hashes and integrity.',
      minutes: 9,
      sceneTitle: 'Fingerprints for data',
      sceneHint: 'Type anything to hash it with real SHA-256',
      scene: lazy(() => import('./scenes/Hash')),
      steps: [
        { title: 'A fingerprint for any data', body: 'A hash function turns input of any size into a fixed-size **digest**: SHA-256 always outputs 256 bits. Same input, same hash; it is easy to compute and **infeasible to reverse**. Type in the box: this is real SHA-256.' },
        { title: 'Tiny change, totally different hash', body: '“₹1000” vs “₹9000”: one character differs, yet about **half of the 256 bits** flip. You can’t tweak an input to get a hash “close to” another.' },
        { title: 'Collisions and the birthday paradox', body: 'With only 23 people there is a **50%** chance two share a birthday. Similarly, collisions in an n-bit hash appear after ~2^(n/2) tries. That broke MD5 and SHA-1; SHA-256 needs ~2¹²⁸.' },
        { title: 'Storing passwords', body: 'Sites should store a **hash** of your password, not the password. But plain hashes leak: identical passwords give identical hashes, and common ones sit in precomputed **rainbow tables**. A random **salt** per user fixes both. Toggle it.' },
        { title: 'Slow on purpose', body: 'General hashes are built to be fast, which helps attackers guessing billions of passwords per second. **bcrypt, scrypt and Argon2** are deliberately slow (and memory-hungry). Raise the cost and watch the cracking time grow.' },
        { title: 'Integrity checks', body: 'Compare a download’s hash with the one published by the developer: match = identical file. Git commit IDs, backups and blockchains rely on this. But a hash alone doesn’t prove **who** published it: that needs a signature.' },
      ],
      deepDive: `**Properties of a cryptographic hash** H:

**Pre-image resistance**: given h, you can't find m with H(m) = h.
**Second pre-image resistance**: given m, you can't find another m′ with the same hash.
**Collision resistance**: you can't find any two inputs with the same hash.

**Families**:

**MD5** (broken: practical collisions, used in the Flame malware's forged certificate).
**SHA-1** (collision demonstrated by "SHAttered" in 2017).
**SHA-2** (SHA-256/512, the workhorses).
**SHA-3** (Keccak, a different sponge design).
**BLAKE2/3** (very fast).

Hashes are not encryption: there is no key and nothing to decrypt.

**Uses**: integrity checks, digital signatures (sign the hash, not the whole file), **HMAC** (keyed hashes for message authentication), key derivation (HKDF), commitments, content addressing (Git, IPFS), Merkle trees (certificate transparency, blockchains), and proof-of-work.

**Passwords**: use a slow, salted, memory-hard function: **Argon2id** (recommended), scrypt or bcrypt, with tuned parameters. Add rate limiting, breach-password checks and multi-factor authentication. Better still, use **passkeys** (public-key login) so there is no shared secret to steal at all.

**Length-extension**: SHA-256 (Merkle–Damgård construction) lets attackers extend \`H(secret‖msg)\` without knowing the secret. That is why **HMAC** exists, and why you should never build MACs by simple concatenation.`,
      keyPoints: [
        'Hashes map any input to a **fixed-size fingerprint**; one-way and collision-resistant.',
        'Tiny input changes flip ~**half the output bits**.',
        'Store passwords with a **unique salt** and a **slow** hash (Argon2, bcrypt).',
        'Hashes prove **integrity**; signatures add **who**.',
      ],
      quiz: [
        { q: 'Why add a unique salt to each password before hashing?', options: ['To make passwords shorter', 'So identical passwords get different hashes and rainbow tables don’t work', 'To encrypt the database', 'To speed up logins'], answer: 1, explain: 'Salts make precomputation useless and hide reuse between users.' },
        { q: 'Why are bcrypt/Argon2 preferred over SHA-256 for passwords?', options: ['They are faster', 'They are deliberately slow, making mass guessing expensive', 'They produce shorter hashes', 'They can be decrypted'], answer: 1, explain: 'Slowness hurts attackers much more than legitimate logins.' },
        { q: 'About how many random inputs before a collision is likely in an n-bit hash?', options: ['2ⁿ', '2^(n/2)', 'n²', 'n'], answer: 1, explain: 'The birthday bound: roughly the square root of the number of outputs.' },
      ],
    },
    {
      id: 'key-exchange',
      tag: 'DH',
      title: 'Diffie-Hellman: Agreeing on a Secret in Public',
      summary: 'The paint analogy, clock arithmetic, real numbers, what an eavesdropper faces, man-in-the-middle and elliptic curves.',
      minutes: 10,
      sceneTitle: 'A shared secret, out in the open',
      sceneHint: 'Pick secrets for Alice and Bob',
      scene: lazy(() => import('./scenes/KeyExchange')),
      steps: [
        { title: 'Mixing paint', body: 'Alice and Bob agree on a common colour in public. Each mixes in a **secret colour** and sends the mixture. Each then adds **their own secret** to the other’s mixture, and both end with the **same final colour**. Eve sees only mixtures, and unmixing paint is hard.' },
        { title: 'Clock arithmetic', body: 'The mathematical “paint” is **modular exponentiation**: 5^x mod 23 jumps around a 23-hour clock. Computing it is easy; recovering x from the result (the **discrete logarithm**) is hard for huge numbers.' },
        { title: 'The real exchange', body: 'Public: p = 23, g = 5. Alice picks secret a and sends A = 5^a mod 23; Bob sends B = 5^b mod 23. Alice computes B^a, Bob computes A^b, and **both get the same number** because (5^a)^b = (5^b)^a. Try other secrets.' },
        { title: 'What Eve faces', body: 'Eve knows p, g, A and B. To get the secret she must find a from A: easy by trial with p = 23, **impossible with 2048-bit p** (or a 256-bit elliptic curve). No secret ever crossed the wire.' },
        { title: 'Man-in-the-middle', body: 'But Diffie-Hellman alone doesn’t say **who** you exchanged with. Mallory can run one exchange with Alice and another with Bob, and relay everything. The fix is **authentication**: signatures and certificates (next chapters).' },
        { title: 'Elliptic curves', body: 'Modern systems use **elliptic-curve Diffie-Hellman** (X25519). “Adding” points on a curve is easy to repeat and hard to undo. A 256-bit curve key matches a 3,072-bit classic key, which makes it fast and compact.' },
      ],
      deepDive: `**Diffie–Hellman key exchange** (1976, building on Merkle's ideas; discovered earlier in secret at GCHQ) was the start of public-key cryptography. It lets two parties who have never met derive a shared secret over a public channel.

**Security assumptions**: the Discrete Logarithm Problem (recover a from g^a mod p) and the related Computational/Decisional Diffie–Hellman problems. Parameters matter: use standard groups (RFC 7919) or curves (X25519, P-256). The 2015 **Logjam** attack exploited servers that still accepted weak 512-bit "export" groups.

**Ephemeral keys and forward secrecy**: in TLS 1.3 both sides generate fresh key shares for every connection (ECDHE). Even if a server's long-term private key is stolen later, past sessions stay safe, because their ephemeral secrets were deleted. That property is **forward secrecy**.

**Authentication**: unauthenticated DH is vulnerable to man-in-the-middle attacks, so protocols bind the exchange to identities:

**TLS**: the server signs the handshake with its certificate key.
**SSH**: host-key fingerprints, trust-on-first-use.
**Signal**: identity keys plus safety-number verification.

**Elliptic-curve cryptography**: points on y² = x³ + ax + b over a finite field form a group. Scalar multiplication n·P uses double-and-add, while the reverse (ECDLP) has no efficient classical algorithm. Curve25519 was designed for speed and resistance to implementation mistakes.

**Post-quantum**: Shor's algorithm would break both finite-field DH and ECDH. TLS and messaging apps are deploying **hybrid key exchange**, X25519 + **ML-KEM** (Kyber), so a session stays secure if either one holds.`,
      keyPoints: [
        'DH lets two strangers derive a **shared secret over a public channel**.',
        'Security rests on the **discrete logarithm** being hard.',
        'Plain DH is vulnerable to **man-in-the-middle**: authenticate it.',
        '**ECDH (X25519)** with ephemeral keys gives fast, forward-secret sessions.',
      ],
      quiz: [
        { q: 'What does Diffie-Hellman achieve?', options: ['Encrypts files directly', 'Two parties agree on a shared secret without ever sending it', 'Proves identity', 'Hashes passwords'], answer: 1, explain: 'Only public values cross the network; the secret is computed on each side.' },
        { q: 'Why is basic Diffie-Hellman vulnerable to a man-in-the-middle?', options: ['The numbers are too small', 'It doesn’t authenticate who is on the other end', 'It uses symmetric keys', 'It needs the internet'], answer: 1, explain: 'An attacker can run separate exchanges with each side.' },
        { q: 'What is forward secrecy?', options: ['Keys are sent ahead of time', 'Past sessions stay secure even if a long-term key is later stolen', 'Encryption that works in the future', 'Messages arrive before they are sent'], answer: 1, explain: 'Ephemeral session keys are discarded, so old traffic can’t be decrypted later.' },
      ],
    },
    {
      id: 'rsa-signatures',
      tag: 'RSA',
      title: 'Public Keys, RSA and Digital Signatures',
      summary: 'Open padlocks, building an RSA key pair, encrypting with exponents, signatures, factoring and the quantum future.',
      minutes: 10,
      sceneTitle: 'Two keys instead of one',
      sceneHint: 'Choose primes, encrypt a number, tamper with a signed document',
      scene: lazy(() => import('./scenes/Rsa')),
      steps: [
        { title: 'Open padlocks', body: 'Bob hands out **open padlocks** (his public key). Anyone can snap one shut on a box; only Bob’s **private key** opens it. No shared secret needed in advance: that is **public-key** (asymmetric) cryptography.' },
        { title: 'Making an RSA key pair', body: 'Pick two secret primes p and q, multiply them to get **n**, compute φ = (p−1)(q−1), choose **e**, and find **d** so that e·d ≡ 1 (mod φ). Public key: (n, e). Private key: d. Change the primes.' },
        { title: 'Encrypt and decrypt', body: 'Encrypt: **c = mᵉ mod n**. Decrypt: **m = cᵈ mod n**. The exponents undo each other, and only someone knowing d (i.e. the factors of n) can reverse it. Try different messages.' },
        { title: 'Digital signatures', body: 'Run it backwards: Bob signs the **hash** of a document with his **private** key; anyone verifies with his **public** key. Change one character of the document and verification fails. Signatures prove authorship and integrity.' },
        { title: 'Why factoring protects RSA', body: 'Multiplying primes is instant; factoring n is brutally hard. The record is a 250-digit number (2020, ~2,700 core-years). Standard RSA-2048 has 617 digits: far beyond reach.' },
        { title: 'The quantum question', body: 'A large quantum computer running **Shor’s algorithm** would break RSA and elliptic curves (not AES). New **post-quantum** standards (ML-KEM, ML-DSA) are being deployed now, often in hybrid with today’s algorithms.' },
      ],
      deepDive: `**RSA** (Rivest, Shamir, Adleman, 1977) works because of Euler's theorem: \`m^(e·d) ≡ m (mod n)\` when \`e·d ≡ 1 (mod φ(n))\`. Computing d requires φ(n), which requires the factors of n. The common public exponent is 65537 (here 17 or larger, to keep the toy numbers small).

**Real-world use**:

**Padding**: textbook RSA (as shown) is insecure. It is deterministic and malleable. Encryption uses **OAEP** and signatures use **PSS** padding.
**Hybrid encryption**: public-key operations are slow, so they protect only a random symmetric key, which then encrypts the data (or an ephemeral ECDH exchange does the job).
**Key sizes**: RSA-2048 minimum, 3072+ for long-term use. ECC achieves equivalent security with 256-bit keys, so ECDSA and **Ed25519** signatures are now common.

**Digital signatures are everywhere**: TLS certificates, software updates and app stores, code signing, Git commits, PDFs, e-passports, DNSSEC, cryptocurrency transactions, and **passkeys**, where your device signs a login challenge and the website stores only your public key.

**Public key infrastructure (PKI)** answers "whose public key is this?". Certificate authorities sign statements binding keys to names (next chapter). Alternatives include the web of trust (PGP) and key transparency logs.

**Post-quantum cryptography**: NIST standardised **ML-KEM** (key encapsulation, from Kyber), **ML-DSA** (signatures, from Dilithium) and **SLH-DSA** (hash-based signatures) in 2024. They rest on lattice and hash problems with no known efficient quantum attacks. Migrating the world's PKI to them is a major, ongoing engineering effort.`,
      keyPoints: [
        '**Public key** encrypts/verifies; **private key** decrypts/signs.',
        'RSA security rests on the difficulty of **factoring n = p × q**.',
        '**Signatures** prove who signed and that the content is unchanged.',
        'Quantum computers threaten RSA/ECC; **post-quantum** algorithms are rolling out.',
      ],
      quiz: [
        { q: 'To send Bob a secret with RSA, Alice uses…', options: ['Her private key', 'Bob’s public key', 'Bob’s private key', 'A shared password'], answer: 1, explain: 'Only Bob’s private key can decrypt it.' },
        { q: 'To sign a document, Bob uses…', options: ['His private key', 'His public key', 'Alice’s public key', 'No key'], answer: 0, explain: 'Signing uses the private key; anyone verifies with the public key.' },
        { q: 'What would a large quantum computer running Shor’s algorithm break?', options: ['AES-256', 'SHA-256', 'RSA and elliptic-curve cryptography', 'One-time pads'], answer: 2, explain: 'Shor efficiently factors and solves discrete logs; symmetric crypto only weakens slightly.' },
      ],
    },
    {
      id: 'https-tls',
      tag: 'HTTPS',
      title: 'HTTPS and TLS: The Padlock in Your Browser',
      summary: 'The TLS 1.3 handshake step by step, certificate checks, what stays visible, and how certificates are issued.',
      minutes: 9,
      sceneTitle: 'A TLS 1.3 handshake',
      sceneHint: 'Replay each step to watch the messages',
      scene: lazy(() => import('./scenes/Tls')),
      steps: [
        { title: 'ClientHello', body: 'Your browser says hello: supported TLS version and ciphers, the site name (**SNI**), and its half of an **X25519 Diffie-Hellman** exchange, so keys can be ready after one round trip.' },
        { title: 'ServerHello and keys', body: 'The server sends its key share. Both sides now compute the same secret and derive **session keys**. Everything after this is encrypted, including the server’s **certificate** and a **signature** over the handshake.' },
        { title: 'Checking the certificate', body: 'The browser checks the chain: **shop.example’s certificate ← intermediate CA ← a root CA it trusts**. It also checks the name, the expiry date and the signature. This is what stops a man-in-the-middle.' },
        { title: 'Encrypted traffic', body: 'The client sends Finished, then the real request: `GET /account` with your cookies, all encrypted with **AES-GCM** or **ChaCha20-Poly1305**. One round trip, then data flows.' },
        { title: 'What Eve can still see', body: 'On public Wi-Fi Eve sees ciphertext, IP addresses, the **site name** (SNI), and traffic sizes and timing. She can’t see URLs, cookies, passwords or page content.' },
        { title: 'Where certificates come from', body: 'The site proves it controls the domain to a **certificate authority** (e.g. by serving a token), and the CA signs a certificate, often free and automatic via **ACME**, renewed every 90 days and logged publicly.' },
      ],
      deepDive: `**TLS** (Transport Layer Security, the successor to SSL) secures HTTPS, email, VPNs, APIs and more. **TLS 1.3** (2018) simplified and hardened the protocol:

A one-round-trip handshake (optional 0-RTT resumption, which has replay caveats).
Only forward-secret (EC)DHE key exchange; static RSA key transport was removed.
Only AEAD ciphers: AES-GCM, ChaCha20-Poly1305.
Encrypted certificates.
Old weak options removed (RC4, CBC-mode MAC-then-encrypt, SHA-1, compression).

**Certificates** (X.509) bind a public key to names, carry a validity period and extensions, and are signed by a CA. Browsers and operating systems ship **root stores**. Defences against mis-issuance include **Certificate Transparency** (public append-only logs that browsers require), CAA DNS records and short certificate lifetimes. Revocation uses CRLs and OCSP, though in practice it is weak, which is one reason lifetimes keep shrinking.

**Common failure modes**: expired certificates, misconfigured chains, users clicking through warnings, and TLS-intercepting middleboxes. **HSTS** tells browsers to always use HTTPS for a site, preventing downgrade to HTTP.

**Visible metadata**: DNS lookups (unless using DNS-over-HTTPS/TLS), SNI (hidden by **Encrypted Client Hello**, now being deployed), IP addresses and traffic patterns.

**mTLS** (mutual TLS) also authenticates the client with a certificate and is common between services inside cloud platforms. **QUIC/HTTP/3** builds TLS 1.3 directly into a UDP-based transport.`,
      keyPoints: [
        'TLS 1.3: **ECDHE key exchange** + server **signature** + AEAD encryption.',
        'Certificates chain to a **trusted root CA**; this stops man-in-the-middle attacks.',
        'HTTPS hides content, URLs and cookies, but not **which site** or traffic patterns.',
        'CAs validate domain control; certificates are short-lived and publicly logged.',
      ],
      quiz: [
        { q: 'What prevents a man-in-the-middle in TLS?', options: ['Diffie-Hellman alone', 'The server’s certificate signed by a trusted CA and its signature over the handshake', 'Using port 443', 'Long passwords'], answer: 1, explain: 'Authentication binds the key exchange to the real server.' },
        { q: 'On public Wi-Fi with HTTPS, what can an eavesdropper typically still see?', options: ['Your password', 'The page contents', 'Which website (domain) you connect to', 'Your cookies'], answer: 2, explain: 'The domain is visible via SNI/DNS/IP; content is encrypted.' },
        { q: 'Why does TLS 1.3 use ephemeral (EC)DHE key exchange?', options: ['It is shorter to type', 'It provides forward secrecy', 'It avoids certificates', 'It compresses data'], answer: 1, explain: 'Fresh keys per session mean a stolen server key can’t decrypt old traffic.' },
      ],
    },
    {
      id: 'end-to-end',
      tag: 'E2EE',
      title: 'End-to-End Encrypted Messaging',
      summary: 'Who holds the keys, device keys and prekeys, the double ratchet, safety numbers, metadata and endpoint risks.',
      minutes: 9,
      sceneTitle: 'Only the two phones can read it',
      sceneHint: 'Turn end-to-end encryption off and on; swap a key',
      scene: lazy(() => import('./scenes/E2ee')),
      steps: [
        { title: 'In transit vs end to end', body: 'With only TLS, your message is encrypted to the **server**, which can read it. With **end-to-end encryption** only the recipients’ devices hold the keys; the server relays ciphertext it can’t open. Toggle it.' },
        { title: 'Keys live on devices', body: 'Each phone generates a **key pair**. Only **public keys** (identity key and one-time prekeys) are uploaded. A sender fetches them and runs a Diffie-Hellman handshake (X3DH) to get a secret, even if the recipient is offline.' },
        { title: 'The double ratchet', body: 'Every message uses a **new key**, derived one-way from the previous one, with fresh Diffie-Hellman steps mixed in. Steal one key and you read **one** message: not the past (**forward secrecy**), and soon not the future either.' },
        { title: 'Verifying safety numbers', body: 'The server distributes public keys. What if it hands out an attacker’s? Comparing **safety numbers** (or scanning QR codes) in person reveals any swap. Toggle the malicious swap.' },
        { title: 'Metadata', body: 'E2EE hides **content**. Servers may still see **who** talks to whom, when, how often and from where. Some designs minimise this (sealed sender, no logs), but metadata can be very revealing.' },
        { title: 'The endpoints', body: 'Messages are decrypted on the phones, so **malware, an unlocked phone, unencrypted backups** or the recipient sharing screenshots bypass the cryptography. Keep devices updated, locked and backed up with encryption.' },
      ],
      deepDive: `**The Signal Protocol** (Perrin and Marlinspike, 2013–2016) underpins Signal and has been adopted by WhatsApp, Google Messages (RCS) and others. Its components:

**X3DH / PQXDH**: asynchronous key agreement using identity keys, signed prekeys and one-time prekeys. PQXDH adds ML-KEM for post-quantum protection.
**Double Ratchet**: a symmetric-key ratchet (a KDF chain, so each message key is used once) combined with a Diffie–Hellman ratchet (new DH key pairs as the conversation turns). It provides **forward secrecy** and **post-compromise security** ("self-healing").
**Sesame**: multi-device session management.

**Group chats** use sender keys or newer protocols like **MLS** (Messaging Layer Security, RFC 9420), which scale efficiently to large groups with a tree of keys.

**Key verification**: safety numbers are fingerprints of both parties' identity keys. **Key transparency** systems publish auditable logs so clients can detect a server serving different keys to different people, without manual checks.

**Beyond messaging**: end-to-end encrypted backups (keys protected by a PIN and secure hardware enclaves), encrypted cloud storage, password managers (zero-knowledge vaults) and video calls (SFrame).

**Policy debates**: law-enforcement access ("exceptional access") versus security. Cryptographers broadly agree that any mechanism letting a third party read messages creates a vulnerability that others can exploit. Client-side scanning proposals raise similar concerns.

**Takeaway**: encryption is strong mathematics, but real security also depends on key management, verification, metadata protection, software quality and the security of the devices at each end.`,
      keyPoints: [
        'E2EE: **only endpoints hold keys**; the server relays ciphertext.',
        'The **double ratchet** gives a new key per message: forward secrecy and self-healing.',
        'Verify **safety numbers** to rule out key substitution.',
        'E2EE doesn’t hide all **metadata** or protect a **compromised device**.',
      ],
      quiz: [
        { q: 'With end-to-end encryption, who can read the message content?', options: ['The messaging company’s servers', 'Only the sender’s and recipients’ devices', 'Anyone on the same Wi-Fi', 'The internet provider'], answer: 1, explain: 'Keys exist only on the endpoints.' },
        { q: 'What does comparing safety numbers protect against?', options: ['Slow networks', 'A server or attacker substituting someone’s public key (man-in-the-middle)', 'Phone theft', 'Spam'], answer: 1, explain: 'Matching fingerprints prove you have the right key.' },
        { q: 'Which is NOT protected by end-to-end encryption?', options: ['Message text in transit', 'Message text on the server', 'Messages read by spyware on your unlocked phone', 'Photos sent in the chat'], answer: 2, explain: 'Once decrypted on a compromised device, encryption can’t help.' },
      ],
    },
  ],
}
