import {
  engine,
  Entity,
  Transform,
  MeshRenderer,
  Material
} from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { AudioManager } from './audio'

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
   * Passes the glowing heart potato to the nearest player or companion.
   */
  public static passPotato(localPlayerPos: Vector3) {
    let nearestOtherPlayer: Entity | null = null
    let minDistance = 6.0 // Max pass distance

    for (const [entity, transform] of engine.getEntitiesWith(Transform)) {
      if (entity === engine.PlayerEntity || entity === engine.RootEntity || entity === this.potatoEntity) continue
      const dist = Vector3.distance(localPlayerPos, transform.position)
      if (dist < minDistance) {
        minDistance = dist
        nearestOtherPlayer = entity
      }
    }

    if (nearestOtherPlayer) {
      this.currentHolderEntity = nearestOtherPlayer
      this.isLocalPlayerHolder = false
      AudioManager.playSuccess()
    } else {
      // Toggle solo holder
      this.isLocalPlayerHolder = !this.isLocalPlayerHolder
      AudioManager.playClick()
    }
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

