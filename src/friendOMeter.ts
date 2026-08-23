import {
  engine,
  Entity,
  Transform,
  MeshRenderer,
  MeshCollider,
  Material,
  TextShape,
  Billboard,
  BillboardMode
} from '@dcl/sdk/ecs'
import { Color4, Quaternion, Vector3 } from '@dcl/sdk/math'
import { AudioManager } from './audio'
import { FriendCompatibilityResult } from './types'
import { Environment } from './environment'
import { WardrobeManager } from './wardrobeManager'

export class FriendOMeter {
  public static padA: Entity
  public static padB: Entity
  public static heartEntity: Entity
  public static readoutEntity: Entity
  public static subTextEntity: Entity
  public static holoBuddyEntity: Entity | null = null

  public static isScanning: boolean = false
  public static isHoloBuddyActive: boolean = false
  public static lastResult: FriendCompatibilityResult | null = null
  private static scanTimer: number = 0

  public static readonly PAD_A_POS = Vector3.create(5, 0.2, 17.5)
  public static readonly PAD_B_POS = Vector3.create(5, 0.2, 14.5)

  public static init() {
    // Pad A (Left) - Pink Neon
    this.padA = engine.addEntity()
    Transform.create(this.padA, {
      position: this.PAD_A_POS,
      scale: Vector3.create(2, 0.2, 2)
    })
    MeshRenderer.setCylinder(this.padA)
    MeshCollider.setBox(this.padA)
    Material.setPbrMaterial(this.padA, {
      albedoColor: Color4.fromHexString('#ff007f'),
      emissiveColor: Color4.fromHexString('#ff007f'),
      emissiveIntensity: 1.4
    })

    // Pad B (Right) - Cyan Neon
    this.padB = engine.addEntity()
    Transform.create(this.padB, {
      position: this.PAD_B_POS,
      scale: Vector3.create(2, 0.2, 2)
    })
    MeshRenderer.setCylinder(this.padB)
    MeshCollider.setBox(this.padB)
    Material.setPbrMaterial(this.padB, {
      albedoColor: Color4.fromHexString('#00f0ff'),
      emissiveColor: Color4.fromHexString('#00f0ff'),
      emissiveIntensity: 1.4
    })

    // Central Floating Heart Sculpture
    this.heartEntity = engine.addEntity()
    Transform.create(this.heartEntity, {
      position: Vector3.create(5, 2.8, 16),
      scale: Vector3.create(1.2, 1.2, 1.2),
      rotation: Quaternion.fromEulerDegrees(0, 90, 0)
    })
    MeshRenderer.setSphere(this.heartEntity)
    Material.setPbrMaterial(this.heartEntity, {
      albedoColor: Color4.fromHexString('#ff1493'),
      emissiveColor: Color4.fromHexString('#ff007f'),
      emissiveIntensity: 2.2
    })

    // Readout Display (Billboard)
    this.readoutEntity = engine.addEntity()
    Transform.create(this.readoutEntity, {
      position: Vector3.create(5, 4.3, 16)
    })
    TextShape.create(this.readoutEntity, {
      text: 'FRIEND-O-METER\nSTEP ON PADS WITH A FRIEND!',
      fontSize: 3.5,
      textColor: Color4.fromHexString('#ffffff')
    })
    Billboard.create(this.readoutEntity, {
      billboardMode: BillboardMode.BM_Y
    })

    this.subTextEntity = engine.addEntity()
    Transform.create(this.subTextEntity, {
      position: Vector3.create(5, 3.6, 16)
    })
    TextShape.create(this.subTextEntity, {
      text: '💖 2-PLAYER COMPATIBILITY SCANNER 💖',
      fontSize: 2.2,
      textColor: Color4.fromHexString('#ff69b4')
    })
    Billboard.create(this.subTextEntity, {
      billboardMode: BillboardMode.BM_Y
    })
  }

  /**
   * Spawns or toggles a 3D companion avatar on Pad B for solo players.
   */
  public static toggleHoloBuddy(): boolean {
    this.isHoloBuddyActive = !this.isHoloBuddyActive

    if (this.isHoloBuddyActive) {
      if (!this.holoBuddyEntity) {
        this.holoBuddyEntity = engine.addEntity()
      }
      Transform.createOrReplace(this.holoBuddyEntity, {
        position: Vector3.create(5, 0.85, 14.5),
        scale: Vector3.create(1.0, 1.0, 1.0),
        rotation: Quaternion.fromEulerDegrees(0, 90, 0)
      })
      WardrobeManager.applyAvatarShape(this.holoBuddyEntity, WardrobeManager.companionPreset)

      AudioManager.playSuccess()
      this.updateStatusText(`🤖 ${WardrobeManager.companionPreset.name} CONNECTED!\nREADY TO SCAN!`)
    } else {
      if (this.holoBuddyEntity) {
        Transform.createOrReplace(this.holoBuddyEntity, {
          position: Vector3.create(5, -10, 14.5),
          scale: Vector3.Zero()
        })
      }
      this.updateStatusText('FRIEND-O-METER\nSTEP ON PADS WITH A FRIEND!')
    }

    return this.isHoloBuddyActive
  }

  public static refreshHoloBuddy() {
    if (this.isHoloBuddyActive && this.holoBuddyEntity) {
      WardrobeManager.applyAvatarShape(this.holoBuddyEntity, WardrobeManager.companionPreset)
      this.updateStatusText(`🤖 ${WardrobeManager.companionPreset.name} CONNECTED!\nREADY TO SCAN!`)
    }
  }


  public static updateStatusText(mainText: string, subText?: string) {
    TextShape.createOrReplace(this.readoutEntity, {
      text: mainText,
      fontSize: 3.5,
      textColor: Color4.fromHexString('#ffffff')
    })
    if (subText) {
      TextShape.createOrReplace(this.subTextEntity, {
        text: subText,
        fontSize: 2.2,
        textColor: Color4.fromHexString('#ff69b4')
      })
    }
  }

  public static triggerScan(partnerType: 'multiplayer' | 'holo-buddy' = 'multiplayer'): FriendCompatibilityResult {
    this.isScanning = true
    this.scanTimer = 3.0
    AudioManager.playHeartBeat()

    // Activate laser beam between pads
    if (Environment.laserBeamEntity) {
      Transform.createOrReplace(Environment.laserBeamEntity, {
        position: Vector3.create(5, 0.4, 16),
        scale: Vector3.create(0.25, 0.25, 3.2),
        rotation: Quaternion.fromEulerDegrees(0, 0, 0)
      })
      Material.setPbrMaterial(Environment.laserBeamEntity, {
        albedoColor: Color4.create(1, 0, 0.8, 0.9),
        emissiveColor: Color4.fromHexString('#ff00ff'),
        emissiveIntensity: 4.5
      })
    }

    const titles: FriendCompatibilityResult[] = [
      { score: 100, title: '100% — METAVERSE SOULMATES! 💫', badge: 'Soulmate', description: 'Unbreakable bond across all dimensions!' },
      { score: 96, title: '96% — LEGENDARY CO-OP DUO! 🎮', badge: 'Co-op Legends', description: 'Ready to speedrun any game together!' },
      { score: 92, title: '92% — CHAOTIC BESTIES! 🔥', badge: 'Chaos Kings', description: 'Maximum energy and unstoppable laughs!' },
      { score: 88, title: '88% — PARTY ROYALE PARTNERS! 🥳', badge: 'Party Duo', description: 'Always hyping up the dancefloor!' },
      { score: 85, title: '85% — VIBE SYNCHRONIZED! ✨', badge: 'Vibe Master', description: 'Wavelengths completely in sync!' },
      { score: 81, title: '81% — CYPHER CLAN BUDDIES! ⚡', badge: 'Cypher Duo', description: 'Hacking through the Metaverse side-by-side!' },
      { score: 77, title: '77% — DISCO FEVER PARTNERS! 🪩', badge: 'Dance Duo', description: 'Groove rhythm matched to the beat!' },
      { score: 73, title: '73% — BOUNCE PIT SURVIVORS! 🤸', badge: 'Survivor', description: 'Falling and getting back up together!' },
      { score: 68, title: '68% — UNPREDICTABLE DUO! 🎲', badge: 'Wildcards', description: 'Expect the unexpected every round!' },
      { score: 60, title: '60% — OPPOSITES ATTRACT! 🧲', badge: 'Dynamic Pair', description: 'Different styles, unstoppable chemistry!' }
    ]

    const selected = titles[Math.floor(Math.random() * titles.length)]

    this.lastResult = selected

    const partnerPrefix = partnerType === 'holo-buddy' ? '🤖 AI BUDDY' : '👥 DUO'
    TextShape.createOrReplace(this.readoutEntity, {
      text: `${partnerPrefix}: ANALYZING VIBES... ⚡`,
      fontSize: 3.5,
      textColor: Color4.fromHexString('#ffe600')
    })

    return selected
  }

  public static completeScan() {
    if (!this.lastResult) return
    this.isScanning = false
    AudioManager.playCelebration()

    // Reset laser beam
    if (Environment.laserBeamEntity) {
      Transform.createOrReplace(Environment.laserBeamEntity, {
        position: Vector3.create(5, 0.4, 16),
        scale: Vector3.create(0.08, 0.08, 3.0),
        rotation: Quaternion.fromEulerDegrees(0, 0, 0)
      })
      Material.setPbrMaterial(Environment.laserBeamEntity, {
        albedoColor: Color4.create(0.2, 0.8, 1, 0.5),
        emissiveColor: Color4.fromHexString('#00f0ff'),
        emissiveIntensity: 1.2
      })
    }

    TextShape.createOrReplace(this.readoutEntity, {
      text: `${this.lastResult.title}\n+50 FRIENDSHIP STARS! ⭐`,
      fontSize: 3.5,
      textColor: Color4.fromHexString('#00ffcc')
    })

    TextShape.createOrReplace(this.subTextEntity, {
      text: this.lastResult.description,
      fontSize: 2.4,
      textColor: Color4.fromHexString('#ffffff')
    })
  }

  public static update(dt: number, localPlayerPos: Vector3) {
    // Pulse and rotate center heart
    if (this.heartEntity) {
      const time = Date.now() * 0.003
      const heartTransform = Transform.getMutable(this.heartEntity)
      heartTransform.position.y = 2.8 + Math.sin(time) * 0.15
      heartTransform.rotation = Quaternion.fromEulerDegrees(0, (Date.now() * 0.05) % 360, 0)
    }

    if (this.isScanning) {
      this.scanTimer -= dt
      if (this.scanTimer <= 0) {
        this.completeScan()
      }
      return
    }

    // Check presence on Pad A and Pad B
    const distToPadA = Vector3.distance(localPlayerPos, this.PAD_A_POS)
    const distToPadB = Vector3.distance(localPlayerPos, this.PAD_B_POS)

    const onPadA = distToPadA < 1.3
    const onPadB = distToPadB < 1.3

    // Check if second player is present (or Holo-Buddy is on Pad B)
    const partnerOnPadB = this.isHoloBuddyActive || this.detectOtherPlayerNear(this.PAD_B_POS)
    const partnerOnPadA = this.detectOtherPlayerNear(this.PAD_A_POS)

    if ((onPadA && partnerOnPadB) || (onPadB && partnerOnPadA)) {
      this.triggerScan(this.isHoloBuddyActive ? 'holo-buddy' : 'multiplayer')
    }
  }

  private static detectOtherPlayerNear(padPos: Vector3): boolean {
    for (const [entity, transform] of engine.getEntitiesWith(Transform)) {
      if (entity === engine.PlayerEntity || entity === engine.RootEntity) continue
      // If an avatar or entity is within 1.3m of the target pad
      if (Vector3.distance(transform.position, padPos) < 1.3) {
        return true
      }
    }
    return false
  }
}

