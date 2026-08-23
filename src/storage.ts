export type SavedPlayerProgress = {
  stars: number
  highScore: number
  maxStreak: number
  poapClaimed: boolean
  poapTokenId: string | null
  poapTimestamp: string | null
  vipSignature: string | null
  selectedPresetId: string
  companionPresetId: string
  lastSavedAt: string
}

const STORAGE_KEY = 'DCL_FRIENDZONE_PLAYER_DATA_V1'

export class StorageManager {
  private static memoryFallback: Record<string, string> = {}

  private static isLocalStorageAvailable(): boolean {
    try {
      if (typeof globalThis !== 'undefined' && (globalThis as any).localStorage) {
        const testKey = '__dcl_storage_test__'
        ;(globalThis as any).localStorage.setItem(testKey, '1')
        ;(globalThis as any).localStorage.removeItem(testKey)
        return true
      }
    } catch (_) {}
    return false
  }

  public static saveProgress(data: Partial<SavedPlayerProgress>) {
    try {
      const existing = this.loadProgress()
      const merged: SavedPlayerProgress = {
        ...existing,
        ...data,
        lastSavedAt: new Date().toISOString()
      }
      const jsonStr = JSON.stringify(merged)

      if (this.isLocalStorageAvailable()) {
        ;(globalThis as any).localStorage.setItem(STORAGE_KEY, jsonStr)
      } else {
        this.memoryFallback[STORAGE_KEY] = jsonStr
      }
    } catch (e) {
      console.log('StorageManager saveProgress notice: ', e)
    }
  }

  public static loadProgress(): SavedPlayerProgress {
    const defaultData: SavedPlayerProgress = {
      stars: 180,
      highScore: 0,
      maxStreak: 0,
      poapClaimed: false,
      poapTokenId: null,
      poapTimestamp: null,
      vipSignature: null,
      selectedPresetId: 'alex_cyber',
      companionPresetId: 'maya_neon',
      lastSavedAt: new Date().toISOString()
    }

    try {
      let raw: string | null = null
      if (this.isLocalStorageAvailable()) {
        raw = (globalThis as any).localStorage.getItem(STORAGE_KEY)
      } else {
        raw = this.memoryFallback[STORAGE_KEY] || null
      }

      if (raw) {
        const parsed = JSON.parse(raw)
        return {
          ...defaultData,
          ...parsed
        }
      }
    } catch (e) {
      console.log('StorageManager loadProgress notice: ', e)
    }

    return defaultData
  }

  public static clearProgress() {
    try {
      if (this.isLocalStorageAvailable()) {
        ;(globalThis as any).localStorage.removeItem(STORAGE_KEY)
      }
      delete this.memoryFallback[STORAGE_KEY]
    } catch (_) {}
  }
}
