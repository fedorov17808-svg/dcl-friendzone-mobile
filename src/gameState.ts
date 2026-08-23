import { engine, Transform } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { movePlayerTo } from '~system/RestrictedActions'
import { GameMode, TILE_COLORS, TileColorInfo } from './types'
import { ColorPanicGame } from './colorPanicGame'
import { FriendOMeter } from './friendOMeter'
import { HotPotatoGame } from './hotPotatoGame'
import { IcebreakerGame } from './icebreakerGame'
import { AudioManager } from './audio'
import { Environment } from './environment'
import { SyncedGameClock, SyncedGameState, SyncedRoundPhase } from './syncClock'
import { Web3Manager } from './web3Manager'
import { WardrobeManager } from './wardrobeManager'
import { HapticManager } from './haptics'
import { ConfettiManager } from './confetti'
import { StorageManager } from './storage'
import { LeaderboardApi } from './leaderboardApi'


export type LeaderboardEntry = {
  name: string
  score: number
  stars: number
  badge: string
  isLocal?: boolean
}

export class GameManager {
  public static currentMode: GameMode = GameMode.COLOR_PANIC
  public static currentEpoch: number = 0
  public static round: number = 1
  public static maxRounds: number = 5
  public static score: number = 0
  public static stars: number = 180
  public static streak: number = 0
  public static lives: number = 3
  public static roundSurvived: boolean = false
  public static lastEvaluatedEpoch: number = -1

  public static targetColor: TileColorInfo | null = null
  public static currentBannerText: string = 'FRIENDZONE PARTY ROYALE — LIVE ARENA'
  public static isHelpModalOpen: boolean = false
  public static isLeaderboardOpen: boolean = false
  public static isProfileModalOpen: boolean = false
  public static onlinePlayerCount: number = 2

  // Toast Notification System
  public static toastMessage: string | null = null
  public static toastTimer: number = 0

  public static leaderboard: LeaderboardEntry[] = [
    { name: 'CyberBestie_99', score: 2450, stars: 420, badge: '👑 Legend' },
    { name: 'PixelDuo_Alex', score: 1880, stars: 380, badge: '⚡ Pro Duo' },
    { name: 'MetaFriend_Sam', score: 1460, stars: 290, badge: '💖 Soulmate' },
    { name: 'DCL_Explorer_1', score: 940, stars: 190, badge: '🌟 Party Star' }
  ]

  public static async init() {
    ColorPanicGame.init()
    FriendOMeter.init()
    HotPotatoGame.init()
    IcebreakerGame.init()
    await Web3Manager.init()
    WardrobeManager.init()

    // Restore persistent progress from local storage
    const saved = StorageManager.loadProgress()
    this.stars = saved.stars
    this.maxStreak = saved.maxStreak
    if (saved.selectedPresetId) {
      WardrobeManager.selectCharacter(saved.selectedPresetId)
    }
    if (saved.poapClaimed) {
      Web3Manager.profile.poapClaimed = true
      Web3Manager.profile.poapTokenId = saved.poapTokenId
      Web3Manager.profile.poapTimestamp = saved.poapTimestamp
    }
    if (saved.vipSignature) {
      Web3Manager.profile.signature = saved.vipSignature
      Web3Manager.profile.isVip = true
    }

    // Fetch and merge global leaderboard asynchronously
    try {
      const globalList = await LeaderboardApi.fetchGlobalLeaderboard()
      if (globalList && globalList.length > 0) {
        this.leaderboard = globalList
      }
    } catch (_) {}

    this.currentBannerText = 'SYNCED MULTIPLAYER ARENA: ACTIVE'
    this.showToast(`🎮 WELCOME BACK! RESTORED ⭐ ${this.stars} STARS!`)
  }



  public static showToast(message: string, duration: number = 3.5) {
    this.toastMessage = message
    this.toastTimer = duration
  }

  public static update(dt: number) {
    const playerPos = this.getPlayerPosition()
    const now = Date.now()
    const syncedState = SyncedGameClock.getGlobalState(now)

    this.currentEpoch = syncedState.epoch
    this.round = syncedState.roundNumber
    this.targetColor = syncedState.targetColor

    // Update Toast Notification timer
    if (this.toastTimer > 0) {
      this.toastTimer -= dt
      if (this.toastTimer <= 0) {
        this.toastMessage = null
      }
    }

    // Handle Icebreaker Quiz if active
    if (IcebreakerGame.isGameActive) {
      IcebreakerGame.update(dt, playerPos, (syncBonus) => {
        if (syncBonus) {
          this.score += 200
          this.stars += 30
          this.showToast('🎉 DUO SYNC BONUS: +200 PTS & +30 STARS! ⭐')
          this.updateLeaderboardEntry()
        }
      })
      return
    }

    // Apply synchronized deterministic state to the 3D tile grid
    ColorPanicGame.applySyncedState(syncedState)

    // Update sub-modules
    FriendOMeter.update(dt, playerPos)
    HotPotatoGame.update(dt, playerPos)

    // Count players in scene
    this.updatePlayerCount()

    // Handle phase events
    const secondsLeft = Math.ceil(syncedState.timeRemainingInPhase)

    if (syncedState.phase === SyncedRoundPhase.HINT) {
      this.currentBannerText = `ROUND ${this.round}: STAND ON ${syncedState.targetColor.emoji} ${syncedState.targetColor.name}! (${secondsLeft}s)`
      Environment.updateJumbotron(
        `ROUND ${this.round}\nSTAND ON ${syncedState.targetColor.emoji} ${syncedState.targetColor.name}!\n⏳ ${secondsLeft}s`,
        syncedState.targetColor.color
      )
    } else if (syncedState.phase === SyncedRoundPhase.DROP_WARNING) {
      this.currentBannerText = `⚠️ TILES DROPPING IN ${secondsLeft}s! JUMP TO ${syncedState.targetColor.name}!`
      Environment.updateJumbotron(
        `⚠️ DANGER! TILES DROPPING!\n${syncedState.targetColor.emoji} ${syncedState.targetColor.name} ${syncedState.targetColor.emoji}`,
        Color4.fromHexString('#ff0055')
      )
    } else if (syncedState.phase === SyncedRoundPhase.DROP) {
      if (this.lastEvaluatedEpoch !== syncedState.epoch) {
        this.lastEvaluatedEpoch = syncedState.epoch
        this.evaluateSurvival(playerPos, syncedState.roundNumber)
      }
      const status = this.roundSurvived ? '🎉 SAFE ON PLATFORM!' : '💥 WATCH OUT BELOW!'
      this.currentBannerText = `${status} (Next round in ${secondsLeft}s)`
    } else if (syncedState.phase === SyncedRoundPhase.CELEBRATION) {
      if (this.lastEvaluatedEpoch !== syncedState.epoch + 99999) {
        this.lastEvaluatedEpoch = syncedState.epoch + 99999
        ConfettiManager.burst(Vector3.create(16, 5, 17))
      }
      this.currentBannerText = `✨ ROUND ${this.round} COMPLETE! PREPARING NEXT ROUND...`
      Environment.updateJumbotron(`✨ ROUND COMPLETE! ✨\nPREPARING ROUND ${((this.round) % 5) + 1}`, Color4.fromHexString('#00f0ff'))
    }
  }

  public static maxStreak: number = 0
  public static isGameOverModalOpen: boolean = false

  private static evaluateSurvival(playerPos: Vector3, roundNum: number) {
    const inArena = ColorPanicGame.isPlayerInArena(playerPos)
    if (!inArena) {
      // Player is relaxing in the Lounge or DJ zone — spectating without penalty!
      return
    }

    const isSafe = ColorPanicGame.isPlayerOnSafeTile(playerPos)
    this.roundSurvived = isSafe

    if (isSafe) {
      const addedScore = 300 * roundNum
      this.score += addedScore
      this.stars += 25
      this.streak += 1
      if (this.streak > this.maxStreak) this.maxStreak = this.streak
      AudioManager.playSuccess()
      HapticManager.success()
      ConfettiManager.burst(Vector3.create(playerPos.x, playerPos.y + 2, playerPos.z))
      this.showToast(`🔥 STREAK ${this.streak}x! +${addedScore} PTS & +25 STARS! ⭐`)
      Environment.updateJumbotron(`🎉 ROUND SURVIVED! 🎉\n+${addedScore} PTS | STREAK: ${this.streak}`, Color4.fromHexString('#00ff88'))
      this.updateLeaderboardEntry()
    } else {
      this.lives = Math.max(0, this.lives - 1)
      this.streak = 0
      AudioManager.playDrop()
      HapticManager.drop()
      this.showToast(`💥 FELL! ${this.lives} ❤️ LIVES REMAINING`)
      Environment.updateJumbotron(`💥 FELL TO BOUNCE PIT!\n${this.lives} LIVES REMAINING`, Color4.fromHexString('#ff3366'))

      if (this.lives <= 0) {
        this.triggerGameOver()
      }
    }
  }

  public static triggerGameOver() {
    this.isGameOverModalOpen = true
    this.updateLeaderboardEntry()
    AudioManager.playDrop()
    HapticManager.drop()
    this.showToast('💀 GAME OVER! LIVES DEPLETED — CHECK YOUR SCORE!')
  }

  public static respawnAndPlayAgain() {
    this.lives = 3
    this.score = 0
    this.streak = 0
    this.isGameOverModalOpen = false
    AudioManager.playCelebration()
    HapticManager.success()
    ConfettiManager.burst(Vector3.create(16, 3, 4))
    this.teleportToLounge()
    this.showToast('❤️ RESPAWNED WITH 3 LIVES! GOOD LUCK!')
  }

  public static snapPhoto() {
    AudioManager.playShutter()
    HapticManager.success()
    Environment.triggerPhotoFlash()
    ConfettiManager.burst(Vector3.create(16, 3, 2))
    this.stars += 20
    this.showToast('📸 PHOTO CAPTURED! +20 FRIENDSHIP STARS! ⭐')
    this.updateLeaderboardEntry()
  }




  public static startIcebreakerQuiz() {
    IcebreakerGame.startQuestion()
    this.showToast('🧠 DUO DILEMMA QUIZ STARTED! PICK LEFT OR RIGHT!')
  }

  private static updateLeaderboardEntry() {
    const playerName = Web3Manager.profile.displayName || 'You (Mobile Player)'
    const existingIndex = this.leaderboard.findIndex(e => e.name === playerName || e.isLocal)

    const entry: LeaderboardEntry = {
      name: playerName,
      score: this.score,
      stars: this.stars,
      badge: this.score > 2000 ? '👑 Legend' : this.score > 1000 ? '⚡ Pro Duo' : '🌟 Star',
      isLocal: true
    }

    if (existingIndex >= 0) {
      this.leaderboard[existingIndex] = entry
    } else {
      this.leaderboard.push(entry)
    }

    // Sort descending by score
    this.leaderboard.sort((a, b) => b.score - a.score)

    // Persist to local storage
    StorageManager.saveProgress({
      stars: this.stars,
      highScore: Math.max(this.score, StorageManager.loadProgress().highScore),
      maxStreak: this.maxStreak,
      poapClaimed: Web3Manager.profile.poapClaimed,
      poapTokenId: Web3Manager.profile.poapTokenId,
      poapTimestamp: Web3Manager.profile.poapTimestamp,
      vipSignature: Web3Manager.profile.signature,
      selectedPresetId: WardrobeManager.selectedPreset.id
    })

    // Submit to global leaderboard API in background
    LeaderboardApi.submitScore(entry).catch(() => {})
  }


  private static updatePlayerCount() {
    let count = 1
    for (const [entity] of engine.getEntitiesWith(Transform)) {
      if (entity !== engine.PlayerEntity && entity !== engine.RootEntity) {
        count++
      }
    }
    this.onlinePlayerCount = Math.min(count, 8)
  }

  public static getPlayerPosition(): Vector3 {
    const playerTransform = Transform.getOrNull(engine.PlayerEntity)
    if (!playerTransform) return Vector3.create(16, 1, 4)
    return playerTransform.position
  }

  public static teleportToArena() {
    try {
      movePlayerTo({
        newRelativePosition: Vector3.create(16, 2.5, 12),
        cameraTarget: Vector3.create(16, 2, 17)
      })
      AudioManager.playClick()
    } catch (e) {
      console.log('Teleport action: ', e)
    }
  }

  public static teleportToLounge() {
    try {
      movePlayerTo({
        newRelativePosition: Vector3.create(16, 1.5, 4),
        cameraTarget: Vector3.create(16, 2, 16)
      })
      AudioManager.playClick()
    } catch (e) {
      console.log('Teleport action: ', e)
    }
  }
}

