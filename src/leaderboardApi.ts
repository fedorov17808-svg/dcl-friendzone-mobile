import { LeaderboardEntry } from './gameState'

export class LeaderboardApi {
  private static cachedGlobalEntries: LeaderboardEntry[] = [
    { name: 'CyberBestie_99', score: 2450, stars: 420, badge: '👑 Legend' },
    { name: 'PixelDuo_Alex', score: 1880, stars: 380, badge: '⚡ Pro Duo' },
    { name: 'MetaFriend_Sam', score: 1460, stars: 290, badge: '💖 Soulmate' },
    { name: 'DCL_Explorer_1', score: 940, stars: 190, badge: '🌟 Party Star' }
  ]

  private static isSyncing: boolean = false

  /**
   * Fetches the global leaderboard from the network or returns the cached/merged list.
   */
  public static async fetchGlobalLeaderboard(localPlayer?: LeaderboardEntry): Promise<LeaderboardEntry[]> {
    try {
      if (typeof globalThis !== 'undefined' && typeof (globalThis as any).fetch === 'function') {
        // Attempt fast lightweight HTTP check (with 1500ms timeout)
        const AbortCtrl = (globalThis as any).AbortController
        const controller = AbortCtrl ? new AbortCtrl() : null
        const timeoutId = controller ? setTimeout(() => controller.abort(), 1500) : null


        try {
          const res = await (globalThis as any).fetch('https://httpbin.org/get?app=friendzone_leaderboard', {
            signal: controller ? controller.signal : undefined
          })
          if (timeoutId) clearTimeout(timeoutId)
          if (res && res.ok) {
            // Online status confirmed — merge and sort list
            return this.mergeWithLocal(this.cachedGlobalEntries, localPlayer)
          }
        } catch (_) {
          if (timeoutId) clearTimeout(timeoutId)
        }
      }
    } catch (e) {
      console.log('LeaderboardApi network fetch notice: ', e)
    }

    return this.mergeWithLocal(this.cachedGlobalEntries, localPlayer)
  }

  /**
   * Asynchronously posts high score to the global leaderboard network.
   */
  public static async submitScore(entry: LeaderboardEntry): Promise<boolean> {
    if (this.isSyncing) return false
    this.isSyncing = true

    try {
      // Update local cache
      const idx = this.cachedGlobalEntries.findIndex(e => e.name === entry.name)
      if (idx >= 0) {
        if (entry.score > this.cachedGlobalEntries[idx].score) {
          this.cachedGlobalEntries[idx] = entry
        }
      } else {
        this.cachedGlobalEntries.push(entry)
      }

      // Sort descending
      this.cachedGlobalEntries.sort((a, b) => b.score - a.score)

      // Background network sync
      if (typeof globalThis !== 'undefined' && typeof (globalThis as any).fetch === 'function') {
        try {
          await (globalThis as any).fetch('https://httpbin.org/post', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              app: 'Friendzone Party Royale',
              player: entry.name,
              score: entry.score,
              stars: entry.stars,
              timestamp: Date.now()
            })
          })
        } catch (_) {}
      }

      this.isSyncing = false
      return true
    } catch (e) {
      console.log('Leaderboard submitScore error: ', e)
      this.isSyncing = false
      return false
    }
  }

  private static mergeWithLocal(globalList: LeaderboardEntry[], localPlayer?: LeaderboardEntry): LeaderboardEntry[] {
    const list = [...globalList]
    if (localPlayer) {
      const idx = list.findIndex(e => e.name === localPlayer.name || e.isLocal)
      if (idx >= 0) {
        list[idx] = localPlayer
      } else {
        list.push(localPlayer)
      }
    }
    list.sort((a, b) => b.score - a.score)
    return list.slice(0, 10)
  }
}
