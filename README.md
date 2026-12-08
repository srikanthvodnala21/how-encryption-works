# How Encryption Works

From Caesar’s cipher to HTTPS and end-to-end messaging: the ideas behind modern cryptography, animated and interactive.

Seven chapters that take you from breaking ancient ciphers to understanding the padlock in your browser. Crack a substitution cipher with letter frequencies, watch the avalanche effect, hash anything you type with real SHA-256, agree on a secret in public with Diffie-Hellman, build a working RSA key pair and follow a TLS handshake.

**Live site:** https://srikanthvodnala21.github.io/how-encryption-works/

![Home page](docs/screenshots/home.png)

## What is inside

- **7 animated chapters**, each built around one large interactive scene.
- **42 narrated steps**: press *Auto-play* and each step re-poses the animation to show exactly what the text describes, or step through at your own pace.
- **Hands-on controls** in every scene (sliders, toggles, clickable diagrams) to experiment freely.
- A **deep dive** and **key points** for every chapter, plus **21 quiz questions** with explanations.
- **Progress tracking** saved in your browser (no account, no tracking), **dark and light themes**, keyboard-friendly controls, reduced-motion support and a responsive layout for phones and tablets.

## Chapters

| # | Chapter | What you will see |
|---|---|---|
| 1 | **Classic Ciphers and How They Were Broken** | Caesar, brute force, substitution, frequency analysis, Vigenère and the unbreakable one-time pad. |
| 2 | **Symmetric Encryption: AES and Friends** | One shared key, block-cipher rounds, the avalanche effect, modes of operation, key length and authenticated encryption. |
| 3 | **Hash Functions: Digital Fingerprints** | One-way fingerprints, the avalanche effect, collisions and birthdays, password storage, slow hashes and integrity. |
| 4 | **Diffie-Hellman: Agreeing on a Secret in Public** | The paint analogy, clock arithmetic, real numbers, what an eavesdropper faces, man-in-the-middle and elliptic curves. |
| 5 | **Public Keys, RSA and Digital Signatures** | Open padlocks, building an RSA key pair, encrypting with exponents, signatures, factoring and the quantum future. |
| 6 | **HTTPS and TLS: The Padlock in Your Browser** | The TLS 1.3 handshake step by step, certificate checks, what stays visible, and how certificates are issued. |
| 7 | **End-to-End Encrypted Messaging** | Who holds the keys, device keys and prekeys, the double ratchet, safety numbers, metadata and endpoint risks. |

## Screenshots

| | |
|---|---|
| ![Chapter scene](docs/screenshots/chapter-a.png) | ![Chapter scene, light theme](docs/screenshots/chapter-b.png) |

## Run it locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build into dist/
npm run preview    # serve the production build
```

## How it is built

- **React + TypeScript + Vite**, styled with **Tailwind CSS**, page transitions with **Motion**.
- Every scene is hand-drawn on an HTML **canvas** with a small animation kit (`src/kit`): a DPR-aware `Canvas` that pauses when off screen, a step clock that replays a scene when the narration step changes, and an animated sequence-diagram renderer.
- Course content lives in `src/course/index.ts` (chapters, narration, deep dives, quizzes); scenes live in `src/course/scenes/` and load on demand.
- Hash-based routing, so the static build works on GitHub Pages without any server configuration.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which type-checks, builds and publishes `dist/` to GitHub Pages.

## Contributing

Ideas, corrections and new scenes are welcome. Fork the repository, create a branch, run `npm run build` to make sure everything type-checks, and open a pull request with a screenshot of any visual change.

## Note

Educational demonstrations only. The toy ciphers and small keys shown here are deliberately insecure; use well-reviewed libraries and standard protocols for real systems.

## License

[MIT](LICENSE)
