import {
  engine,
  Entity,
  Transform,
  MeshRenderer,
  Material
} from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { AudioManager } from './audio'
import { ObjectPool } from './objectPool'

export enum HotPotatoPhase {
  IDLE = 'IDLE',
  PASSING = 'PASSING',
  CRITICAL = 'CRITICAL',
  EXPLOSION = 'EXPLOSION'
}

export class HotPotatoGame {
  public static potatoEntity: Entity | null = null
  public static isGameActive: boolean = false
  public static holderTimer: number = 20.0
  public static isLocalPlayerHolder: boolean = false
  public static currentHolderEntity: Entity | null = null
  public static phase: HotPotatoPhase = HotPotatoPhase.IDLE

  // Parabolic Throwing Physics
  public static isThrowInFlight: boolean = false
  public static throwProgress: number = 0
  public static throwStartPos: Vector3 = Vector3.Zero()
  public static throwEndPos: Vector3 = Vector3.Zero()

  public static init() {
    if (!this.potatoEntity) {
      this.potatoEntity = engine.addEntity()
      Transform.create(this.potatoEntity, {
        position: Vector3.create(16, -10, 16),
        scale: Vector3.create(0.7, 0.7, 0.7)
      })
      MeshRenderer.setSphere(this.potatoEntity)
      Material.setPbrMaterial(this.potatoEntity, {
        albedoColor: Color4.fromHexString('#ff0055'),
        emissiveColor: Color4.fromHexString('#ff0033'),
        emissiveIntensity: 3.5
      })
    }
  }

  public static startGame() {
    this.isGameActive = true
    this.holderTimer = 20.0
    this.isLocalPlayerHolder = true
    this.isThrowInFlight = false
    this.phase = HotPotatoPhase.PASSING
    AudioManager.playHeartBeat()

    if (!this.potatoEntity) this.init()

    if (this.potatoEntity) {
      Transform.createOrReplace(this.potatoEntity, {
        position: Vector3.create(16, 3, 17),
        scale: Vector3.create(0.8, 0.8, 0.8)
      })
    }
  }

  /**
   * Passes the glowing heart potato to the nearest player or companion with a physical arc throw.
   */
  public static passPotato(localPlayerPos: Vector3) {
    let nearestOtherPlayer: Entity | null = null
    let minDistance = 8.0 // Max pass distance

    for (const [entity, transform] of engine.getEntitiesWith(Transform)) {
      if (entity === engine.PlayerEntity || entity === engine.RootEntity || entity === this.potatoEntity) continue
      const dist = Vector3.distance(localPlayerPos, transform.position)
      if (dist < minDistance) {
        minDistance = dist
        nearestOtherPlayer = entity
      }
    }

    // Initiate Parabolic Arc Flight
    this.isThrowInFlight = true
    this.throwProgress = 0
    this.throwStartPos = Vector3.create(localPlayerPos.x, localPlayerPos.y + 2.0, localPlayerPos.z)

    if (nearestOtherPlayer) {
      const targetT = Transform.getOrNull(nearestOtherPlayer)
      this.throwEndPos = targetT ? Vector3.create(targetT.position.x, targetT.position.y + 2.0, targetT.position.z) : Vector3.create(localPlayerPos.x + 3, localPlayerPos.y + 2, localPlayerPos.z + 3)
      this.currentHolderEntity = nearestOtherPlayer
      this.isLocalPlayerHolder = false
    } else {
      this.throwEndPos = Vector3.create(localPlayerPos.x + (Math.random() - 0.5) * 4, localPlayerPos.y + 2, localPlayerPos.z + (Math.random() - 0.5) * 4)
      this.isLocalPlayerHolder = !this.isLocalPlayerHolder
    }

    AudioManager.playSuccess()
  }

  public static update(dt: number, playerPos: Vector3) {
    if (!this.isGameActive || !this.potatoEntity) return

    this.holderTimer -= dt

    if (this.holderTimer > 5.0) {
      this.phase = HotPotatoPhase.PASSING
    } else if (this.holderTimer > 0) {
      this.phase = HotPotatoPhase.CRITICAL
    } else {
      this.phase = HotPotatoPhase.EXPLOSION
    }

    // Heart pulsation & intensity based on phase
    const speed = this.phase === HotPotatoPhase.CRITICAL ? 0.03 : 0.01
    const pulse = 0.8 + Math.sin(Date.now() * speed) * (this.phase === HotPotatoPhase.CRITICAL ? 0.3 : 0.15)

    // Handle Parabolic Throw in Flight
    if (this.isThrowInFlight) {
      this.throwProgress += dt * 2.8
      if (this.throwProgress >= 1.0) {
        this.isThrowInFlight = false
        this.throwProgress = 1.0
      }

      // Parabolic Bezier height arc
      const currentX = this.throwStartPos.x + (this.throwEndPos.x - this.throwStartPos.x) * this.throwProgress
      const currentZ = this.throwStartPos.z + (this.throwEndPos.z - this.throwStartPos.z) * this.throwProgress
      const arcHeight = Math.sin(this.throwProgress * Math.PI) * 2.5
      const currentY = this.throwStartPos.y + (this.throwEndPos.y - this.throwStartPos.y) * this.throwProgress + arcHeight

      Transform.createOrReplace(this.potatoEntity, {
        position: Vector3.create(currentX, currentY, currentZ),
        scale: Vector3.create(pulse * 1.2, pulse * 1.2, pulse * 1.2)
      })

      // Spawn spark particles from ObjectPool along the flight arc
      ObjectPool.spawn(
        Vector3.create(currentX, currentY, currentZ),
        Vector3.create((Math.random() - 0.5) * 0.5, -0.3, (Math.random() - 0.5) * 0.5),
        '#ff0055',
        0.5
      )
    } else {
      // Attached to current holder
      if (this.isLocalPlayerHolder) {
        Transform.createOrReplace(this.potatoEntity, {
          position: Vector3.create(playerPos.x, playerPos.y + 2.2, playerPos.z),
          scale: Vector3.create(pulse, pulse, pulse)
        })
      } else if (this.currentHolderEntity) {
        const holderTransform = Transform.getOrNull(this.currentHolderEntity)
        if (holderTransform) {
          Transform.createOrReplace(this.potatoEntity, {
            position: Vector3.create(holderTransform.position.x, holderTransform.position.y + 2.2, holderTransform.position.z),
            scale: Vector3.create(pulse, pulse, pulse)
          })
        }
      }
    }

    if (this.phase === HotPotatoPhase.CRITICAL && Math.random() < 0.08) {
      AudioManager.playHeartBeat()
    }

    if (this.holderTimer <= 0) {
      this.isGameActive = false
      this.phase = HotPotatoPhase.IDLE
      AudioManager.playCelebration()
      Transform.createOrReplace(this.potatoEntity, {
        position: Vector3.create(16, -10, 16),
        scale: Vector3.Zero()
      })
    }
  }
}


