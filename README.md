# 💖 Friendzone Party Royale — Decentraland Mobile

[![Decentraland SDK7](https://img.shields.io/badge/Decentraland-SDK7-ff2d55.svg)](https://docs.decentraland.org/)
[![Platform](https://img.shields.io/badge/Platform-Mobile%20First-00f0ff.svg)](https://decentraland.org)
[![Buildathon](https://img.shields.io/badge/Hackathon-Friendzone%20Mobile%20Buildathon-ffe600.svg)](https://dorahacks.io/hackathon/friendzone)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Repository-black.svg?logo=github)](https://github.com/fedorov17808-svg/dcl-friendzone-mobile)


> **Submission for Decentraland Friendzone Mobile Buildathon (DoraHacks)**  
> *A high-octane, mobile-first social micro-game arena & friend hangout hub built with Decentraland SDK 7 (TypeScript & React-ECS) featuring serverless deterministic multiplayer synchronization, real 2-player compatibility scanner with AI companion mode, duo icebreaker quizzes, and Web3 identity integration.*

---

## 🌟 Overview & Architecture Highlights

**Friendzone Party Royale** is engineered specifically for the **Decentraland Mobile App**. It transforms a Decentraland World into a vibrant social hangout where friends compete, cooperate, test their bonds, and capture metaverse memories.

### Key Pillars & Technical Highlights:

1. **⏱️ Deterministic Serverless Multiplayer Synchronization (Epoch PRNG):**
   - Implements a Mulberry32 PRNG seeded by global epoch time intervals (`epoch = Math.floor(Date.now() / 15000)`).
   - All players across any device or browser independently compute the exact same target color, danger warnings, tile drops, and celebration phases simultaneously without latency or server desync.

2. **🤝 2-Player Friend-O-Meter & AI Holo-Buddy:**
   - **Multiplayer Mode:** Real avatar distance tracking requires two players to step onto Pad A and Pad B simultaneously to trigger the compatibility scanner with a pulsing laser energy bridge.
   - **Solo AI Holo-Buddy:** Solo players can tap `[🤖 AI Duo]` to summon an interactive holographic dancing avatar companion for solo gameplay testing and Star rewards.

3. **🧠 Icebreaker Duo Dilemma Quiz:**
   - Real-time 3D arena split into Option A (Neon Cyan Left) and Option B (Neon Magenta Right).
   - Friends vote with their feet by running to their answers. Sync bonuses and Friendship Stars awarded when players align!

4. **📱 Mobile-First Touch UX & React-ECS:**
   - Touch targets > 48px formatted for thumbs on smartphone screens.
   - Real-time **Toast Notification** system for streaks, scores, and photo flashes.
   - Live multiplayer indicator (`👥 Live: X`), interactive Web3 profile modal, and persistent session scoring.
   - Dynamic 3D Jumbotron in the center arena broadcasting live colors and countdowns.

5. **📸 Selfie Photobooth & Cyber DJ Stage:**
   - Photobooth with physical trigger `[📸 Photo]`, screen flash FX, and shutter audio.
   - Cyberpunk DJ Booth featuring a dynamic 4-bar equalizer pulsing in real-time ECS animation loops.

6. **⛓️ Web3 & Decentraland Identity Integration:**
   - Connects to `~system/UserIdentity` to query real avatar profile names, wallet addresses, and VIP status.
   - In-game POAP claim dialog for tournament winners.

---

## 🕹️ Game Modes & Social Hubs

1. **Color Panic (Global Synced Arena):**
   - Watch the top HUD and giant Jumbotron for the target color (e.g. `STAND ON 💖 NEON PINK`).
   - Run to the matching tile before the countdown expires. Non-target tiles drop into the bounce pit!
   - Survive rounds to earn points, build streaks, and rank up on the live leaderboard.

2. **Friend-O-Meter (Compatibility Scanner):**
   - Step onto Pad A while your duo stands on Pad B (or toggle AI Holo-Buddy).
   - Activates an energy laser bridge, analyzes vibes, generates titles (*100% Metaverse Soulmates!*), and awards Friendship Stars.

3. **Icebreaker Quiz (Duo Dilemma):**
   - Arena splits into Option A vs Option B. Run to your side and synchronize answers with friends!

4. **Hot Potato (Heart Tag):**
   - Tap `[🥔 Tag]` and pass the glowing heart to nearby players before the timer expires!

5. **Chill Lounge, DJ Stage & Photobooth:**
   - Balcony overlooking the arena with dance spots, bar seating, animated equalizer, and selfie photo booth.

---

## 🚀 Quick Start & Local Preview

```bash
# 1. Install dependencies
npm install

# 2. Build & Typecheck (0 errors)
npm run build

# 3. Start local development server
npm run start -- -p 8001 --web

# 4. Mobile Preview (Scan QR code in Decentraland Mobile App)
npm run start -- -p 8001 --mobile
```

---

## 📂 Project Architecture

```
dcl-friendzone-mobile/
├── contracts/
│   └── FriendzoneBadge.sol     # ERC-721 + EIP-712 cryptographic signature minting (Polygon)
├── scripts/
│   ├── deploy_contract.js      # Polygon Amoy & Mainnet deployment script
│   └── generate_sounds.js      # 10 Synthesized PCM sound assets (.mp3) + BGM Synthwave loop
├── src/
│   ├── index.ts                # Main scene entrypoint & ECS system orchestration
│   ├── syncClock.ts            # Mulberry32 PRNG & Epoch-based global clock sync
│   ├── gameState.ts            # State machine, scoring, game over & respawn modal
│   ├── storage.ts              # Persistent StorageManager for stars, scores, POAP & skins
│   ├── leaderboardApi.ts       # Global Leaderboard REST API bridge with offline caching
│   ├── colorPanicGame.ts       # 4x4 dynamic tile grid & arena spectator boundaries
│   ├── friendOMeter.ts         # 2-Player proximity scanner & AI Holo-Buddy companion
│   ├── icebreakerGame.ts       # Interactive Duo Dilemma quiz with 3D floor zones
│   ├── wardrobeManager.ts      # 3D Avatar presets, DCL emotes & Lounge mannequin stage
│   ├── web3Manager.ts          # EthereumController signMessage, eth_getBalance & POAP ID
│   ├── hotPotatoGame.ts        # Synced heart tag mini-game with critical pulse
│   ├── confetti.ts             # 3D Celebration fireworks particle system with gravity
│   ├── haptics.ts              # Cross-platform Mobile touch vibration controller
│   ├── environment.ts          # 3D arena, Jump-Pad trampoline, Jumbotron, DJ Booth & Lounge
│   ├── audio.ts                # Spatial DJ Synthwave BGM & 9 UI SFX sound sources
│   ├── systems.ts              # ECS animation loops, auto trampoline launch & safety net
│   ├── ui.tsx                  # Mobile 4x4 touch dock, toasts, modals & HUD
│   ├── types.ts                # Color palettes, game modes & data interfaces
│   └── utils.ts                # Math & formatting helpers
├── tests/
│   ├── syncClock.test.js       # PRNG & Epoch clock mathematical determinism tests
│   ├── gameLogic.test.js       # Scoring, spectator safety, game over & POAP tests
│   ├── storage.test.js         # Persistent storage lifecycle & state merge tests
│   └── contracts.test.js       # ERC-721 EIP-712 payload & leaderboard sync tests
├── .github/workflows/
│   └── ci.yml                  # Automated CI testing & building on every push
├── scene.json                  # 2x2 parcel (32x32m) scene configuration & spawn points
└── package.json
```

---

## 🧪 Automated Unit Test Suite (14/14 Passing)

```bash
npm test
```
- ✔ **ERC-721 Contract Cryptographic Mint Payload Formulation**
- ✔ **Global Leaderboard API - Merge and Sort Logic**
- ✔ **Web3 Address Truncation Logic**
- ✔ **Score & Streak Calculation Mechanics**
- ✔ **Hot Potato Timer & Phase Transitions**
- ✔ **Arena Boundary Safe Spectator Protection**
- ✔ **Game Over & Respawn State Transitions**
- ✔ **POAP Token Certificate ID Generation**
- ✔ **StorageManager - Default State Initialization**
- ✔ **StorageManager - Persistent Progress Lifecycle (Save, Merge & Restore)**
- ✔ **Mulberry32 PRNG - Determinism across identical seeds**
- ✔ **Mulberry32 PRNG - Uniformity & Bounds [0, 1)**
- ✔ **SyncedGameClock - 14-Second Round Phase Transitions**
- ✔ **Color Grid Generator - Guaranteed Target Color Placement**

---

## 📜 License
Open Source — Apache 2.0 / MIT.


