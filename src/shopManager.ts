import { engine, Entity, Transform, MeshRenderer, Material, TextShape, Billboard, BillboardMode } from '@dcl/sdk/ecs'
import { Color4, Quaternion, Vector3 } from '@dcl/sdk/math'
import { AudioManager } from './audio'
import { HapticManager } from './haptics'

export type ShopItem = {
  id: string
  name: string
  emoji: string
  cost: number
  description: string
  durationSec?: number
  isEquipped: boolean
  isPurchased: boolean
}

export class ShopManager {
  public static isShopOpen: boolean = false
  public static speedBoostTimer: number = 0
  public static hasRainbowTrail: boolean = false
  public static hasNeonCrown: boolean = false
  public static crownEntity: Entity | null = null

  public static items: ShopItem[] = [
    {
      id: 'speed_boost',
      name: 'Speed Surge Potion',
      emoji: '⚡',
      cost: 80,
      description: '+25% SPRINT SPEED & AGILITY (Active for 60s)',
      durationSec: 60,
      isEquipped: false,
      isPurchased: false
    },
    {
      id: 'extra_life',
      name: 'Extra Heart Token',
      emoji: '💖',
      cost: 120,
      description: 'GRANTS +1 ARENA LIFE ❤️ (Restores survival buffer)',
      isEquipped: false,
      isPurchased: false
    },
    {
      id: 'rainbow_trail',
      name: 'Rainbow Cyber Aura',
      emoji: '🌈',
      cost: 150,
      description: 'LUMINESCENT TRAIL OF NEON FOOTSTEP PARTICLES',
      isEquipped: false,
      isPurchased: false
    },
    {
      id: 'neon_crown',
      name: 'Holo Party Crown',
      emoji: '👑',
      cost: 200,
      description: '3D FLOATING NEON CROWN OVER AVATAR',
      isEquipped: false,
      isPurchased: false
    }
  ]

  public static init() {
    // 3D Neon Crown Entity (Follows player overhead when unlocked & equipped)
    if (!this.crownEntity) {
      this.crownEntity = engine.addEntity()
      Transform.create(this.crownEntity, {
        position: Vector3.create(16, -10, 16),
        scale: Vector3.Zero()
      })
      MeshRenderer.setBox(this.crownEntity)
      Material.setPbrMaterial(this.crownEntity, {
        albedoColor: Color4.fromHexString('#ffd700'),
        emissiveColor: Color4.fromHexString('#ffe600'),
        emissiveIntensity: 2.5
      })
    }
  }

  public static buyItem(
    itemId: string,
    currentStars: number,
    onSuccess: (newStars: number, message: string) => void
  ): boolean {
    const item = this.items.find(i => i.id === itemId)
    if (!item) return false

    if (currentStars < item.cost) {
      AudioManager.playClick()
      return false
    }

    const newStars = currentStars - item.cost
    item.isPurchased = true
    item.isEquipped = true

    if (item.id === 'speed_boost') {
      this.speedBoostTimer = item.durationSec || 60
    } else if (item.id === 'rainbow_trail') {
      this.hasRainbowTrail = true
    } else if (item.id === 'neon_crown') {
      this.hasNeonCrown = true
    }

    AudioManager.playCelebration()
    HapticManager.success()
    onSuccess(newStars, `🎉 UNLOCKED ${item.emoji} ${item.name}!`)
    return true
  }

  public static update(dt: number, playerPos: Vector3) {
    // 1. Speed boost timer
    if (this.speedBoostTimer > 0) {
      this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt)
    }

    // 2. Animate and attach Neon Crown overhead if equipped
    if (this.hasNeonCrown && this.crownEntity) {
      const crownT = Transform.getMutableOrNull(this.crownEntity)
      if (crownT) {
        crownT.position = Vector3.create(playerPos.x, playerPos.y + 2.35 + Math.sin(Date.now() * 0.004) * 0.08, playerPos.z)
        crownT.scale = Vector3.create(0.45, 0.25, 0.45)
        crownT.rotation = Quaternion.fromEulerDegrees(0, (Date.now() * 0.06) % 360, 0)
      }
    } else if (this.crownEntity) {
      const crownT = Transform.getMutableOrNull(this.crownEntity)
      if (crownT && crownT.scale.x > 0) {
        crownT.scale = Vector3.Zero()
      }
    }
  }
}
