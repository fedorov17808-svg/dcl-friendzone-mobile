import { TILE_COLORS, TileColorInfo } from './types'

/**
 * Deterministic Pseudo-Random Number Generator (Mulberry32)
 * Generates identical sequences given the same seed across all client instances.
 */
export function mulberry32(seed: number): () => number {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export enum SyncedRoundPhase {
  HINT = 'HINT',                 // Players are shown the target color and running to tiles
  DROP_WARNING = 'DROP_WARNING', // Tiles flashing / timer running out
  DROP = 'DROP',                 // Wrong tiles have vanished into the pit
  CELEBRATION = 'CELEBRATION'    // Round cleared, restoring tiles before next round
}

export type SyncedGameState = {
  epoch: number
  roundNumber: number
  phase: SyncedRoundPhase
  timeRemainingInPhase: number
  phaseTotalDuration: number
  targetColor: TileColorInfo
  tileColorIndices: number[] // Grid colors for each of the 16 tiles
}

export class SyncedGameClock {
  // Round timing configuration (in seconds)
  public static readonly HINT_DURATION = 6.0
  public static readonly DROP_WARNING_DURATION = 2.0
  public static readonly DROP_DURATION = 3.5
  public static readonly CELEBRATION_DURATION = 2.5

  public static get ROUND_TOTAL_DURATION(): number {
    return this.HINT_DURATION + this.DROP_WARNING_DURATION + this.DROP_DURATION + this.CELEBRATION_DURATION
  }

  /**
   * Calculates the global synchronized game state at any given millisecond timestamp.
   */
  public static getGlobalState(timestampMs: number = Date.now()): SyncedGameState {
    const totalDurationMs = this.ROUND_TOTAL_DURATION * 1000
    const epoch = Math.floor(timestampMs / totalDurationMs)
    const msIntoRound = timestampMs % totalDurationMs
    const secondsIntoRound = msIntoRound / 1000

    // Seeded PRNG based strictly on epoch
    const rng = mulberry32(epoch * 19937 + 1013904223)

    // Determine target color deterministically
    const targetColorIndex = Math.floor(rng() * TILE_COLORS.length)
    const targetColor = TILE_COLORS[targetColorIndex]

    // Generate deterministic 6x6 tile layout (36 tiles) ensuring target color appears across all quadrants
    const tileIndices: number[] = []
    for (let i = 0; i < 36; i++) {
      tileIndices.push(Math.floor(rng() * TILE_COLORS.length))
    }
    // Guarantee target color positions across quadrants
    tileIndices[Math.floor(rng() * 9)] = targetColorIndex
    tileIndices[9 + Math.floor(rng() * 9)] = targetColorIndex
    tileIndices[18 + Math.floor(rng() * 9)] = targetColorIndex
    tileIndices[27 + Math.floor(rng() * 9)] = targetColorIndex

    const roundNumber = (epoch % 5) + 1

    let phase: SyncedRoundPhase
    let timeRemaining: number
    let phaseTotal: number

    const tHintEnd = this.HINT_DURATION
    const tWarnEnd = tHintEnd + this.DROP_WARNING_DURATION
    const tDropEnd = tWarnEnd + this.DROP_DURATION

    if (secondsIntoRound < tHintEnd) {
      phase = SyncedRoundPhase.HINT
      phaseTotal = this.HINT_DURATION
      timeRemaining = tHintEnd - secondsIntoRound
    } else if (secondsIntoRound < tWarnEnd) {
      phase = SyncedRoundPhase.DROP_WARNING
      phaseTotal = this.DROP_WARNING_DURATION
      timeRemaining = tWarnEnd - secondsIntoRound
    } else if (secondsIntoRound < tDropEnd) {
      phase = SyncedRoundPhase.DROP
      phaseTotal = this.DROP_DURATION
      timeRemaining = tDropEnd - secondsIntoRound
    } else {
      phase = SyncedRoundPhase.CELEBRATION
      phaseTotal = this.CELEBRATION_DURATION
      timeRemaining = this.ROUND_TOTAL_DURATION - secondsIntoRound
    }

    return {
      epoch,
      roundNumber,
      phase,
      timeRemainingInPhase: Math.max(0, timeRemaining),
      phaseTotalDuration: phaseTotal,
      targetColor,
      tileColorIndices: tileIndices
    }
  }
}
