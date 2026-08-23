import { engine, Entity, Transform, AvatarShape } from '@dcl/sdk/ecs'
import { Color3, Quaternion, Vector3 } from '@dcl/sdk/math'

import { AudioManager } from './audio'

export type CharacterPreset = {
  id: string
  name: string
  gender: 'male' | 'female'
  bodyShape: string
  title: string
  avatarEmoji: string
  wearables: string[]
  emotes?: string[]
  skinColor: Color3
  hairColor: Color3
  eyeColor: Color3
}

export const CHARACTER_PRESETS: CharacterPreset[] = [
  {
    id: 'male_cyber_alex',
    name: 'Alex (Cyber Guy)',
    gender: 'male',
    bodyShape: 'urn:decentraland:off-chain:base-avatars:BaseMale',
    title: '⚡ Cyberpunk Runner',
    avatarEmoji: '👦🏻',
    skinColor: Color3.create(0.7, 0.55, 0.45),
    hairColor: Color3.create(0.1, 0.1, 0.1),
    eyeColor: Color3.create(0.2, 0.6, 1.0),
    emotes: ['dance', 'fistpump', 'wave'],
    wearables: [
      'urn:decentraland:off-chain:base-avatars:m_eyes_00',
      'urn:decentraland:off-chain:base-avatars:m_eyebrows_00',
      'urn:decentraland:off-chain:base-avatars:m_mouth_00',
      'urn:decentraland:off-chain:base-avatars:tall_hair',
      'urn:decentraland:off-chain:base-avatars:m_sweater',
      'urn:decentraland:off-chain:base-avatars:m_jeans',
      'urn:decentraland:off-chain:base-avatars:sneakers'
    ]
  },
  {
    id: 'male_neon_kai',
    name: 'Kai (Street Dancer)',
    gender: 'male',
    bodyShape: 'urn:decentraland:off-chain:base-avatars:BaseMale',
    title: '🎧 Street Rhythm DJ',
    avatarEmoji: '🧑🏽',
    skinColor: Color3.create(0.55, 0.38, 0.28),
    hairColor: Color3.create(0.9, 0.2, 0.5),
    eyeColor: Color3.create(0.1, 0.9, 0.8),
    emotes: ['dance', 'clap', 'money'],
    wearables: [
      'urn:decentraland:off-chain:base-avatars:m_eyes_00',
      'urn:decentraland:off-chain:base-avatars:m_eyebrows_00',
      'urn:decentraland:off-chain:base-avatars:m_mouth_00',
      'urn:decentraland:off-chain:base-avatars:dreadlocks',
      'urn:decentraland:off-chain:base-avatars:m_jacket',
      'urn:decentraland:off-chain:base-avatars:f_brown_trousers',
      'urn:decentraland:off-chain:base-avatars:m_mountain_shoes'
    ]
  },
  {
    id: 'female_cyber_maya',
    name: 'Maya (Cyber Popstar)',
    gender: 'female',
    bodyShape: 'urn:decentraland:off-chain:base-avatars:BaseFemale',
    title: '💫 Metaverse Pop Icon',
    avatarEmoji: '👩🏻',
    skinColor: Color3.create(0.75, 0.6, 0.5),
    hairColor: Color3.create(0.0, 0.8, 0.9),
    eyeColor: Color3.create(0.9, 0.2, 0.7),
    emotes: ['dance', 'wave', 'fistpump'],
    wearables: [
      'urn:decentraland:off-chain:base-avatars:f_eyes_00',
      'urn:decentraland:off-chain:base-avatars:f_eyebrows_00',
      'urn:decentraland:off-chain:base-avatars:f_mouth_00',
      'urn:decentraland:off-chain:base-avatars:standard_hair',
      'urn:decentraland:off-chain:base-avatars:f_simple_yellow_tshirt',
      'urn:decentraland:off-chain:base-avatars:f_brown_trousers',
      'urn:decentraland:off-chain:base-avatars:bun_shoes'
    ]
  },
  {
    id: 'female_neon_zoe',
    name: 'Zoe (Neon Gamer)',
    gender: 'female',
    bodyShape: 'urn:decentraland:off-chain:base-avatars:BaseFemale',
    title: '🔥 Party Royale Champion',
    avatarEmoji: '👩🏼',
    skinColor: Color3.create(0.85, 0.7, 0.6),
    hairColor: Color3.create(0.8, 0.1, 0.4),
    eyeColor: Color3.create(0.3, 0.9, 0.4),
    emotes: ['dance', 'clap', 'wave'],
    wearables: [
      'urn:decentraland:off-chain:base-avatars:f_eyes_00',
      'urn:decentraland:off-chain:base-avatars:f_eyebrows_00',
      'urn:decentraland:off-chain:base-avatars:f_mouth_00',
      'urn:decentraland:off-chain:base-avatars:two_tails',
      'urn:decentraland:off-chain:base-avatars:f_sweatshirt',
      'urn:decentraland:off-chain:base-avatars:f_jeans',
      'urn:decentraland:off-chain:base-avatars:sneakers'
    ]
  }
]

export class WardrobeManager {
  public static selectedPreset: CharacterPreset = CHARACTER_PRESETS[0]
  public static companionPreset: CharacterPreset = CHARACTER_PRESETS[2]
  public static isWardrobeOpen: boolean = false
  public static mannequinEntity: Entity | null = null

  public static init() {
    if (!this.mannequinEntity) {
      this.mannequinEntity = engine.addEntity()
      Transform.create(this.mannequinEntity, {
        position: Vector3.create(8.5, 0.6, 6.2),
        scale: Vector3.create(1, 1, 1),
        rotation: Quaternion.fromEulerDegrees(0, 135, 0)
      })
      this.applyAvatarShape(this.mannequinEntity, this.selectedPreset)
    }
  }

  public static selectCharacter(presetId: string): CharacterPreset {
    const found = CHARACTER_PRESETS.find(p => p.id === presetId)
    if (found) {
      this.selectedPreset = found
      if (!this.mannequinEntity) this.init()
      if (this.mannequinEntity) {
        this.applyAvatarShape(this.mannequinEntity, found)
      }
      AudioManager.playSuccess()
    }
    return this.selectedPreset
  }

  public static selectCompanion(presetId: string): CharacterPreset {
    const found = CHARACTER_PRESETS.find(p => p.id === presetId)
    if (found) {
      this.companionPreset = found
      AudioManager.playSuccess()
    }
    return this.companionPreset
  }

  public static applyAvatarShape(entity: Entity, preset: CharacterPreset) {
    AvatarShape.createOrReplace(entity, {
      id: preset.id,
      name: preset.name,
      bodyShape: preset.bodyShape,
      skinColor: preset.skinColor,
      hairColor: preset.hairColor,
      eyeColor: preset.eyeColor,
      wearables: preset.wearables,
      emotes: preset.emotes || ['dance', 'wave']
    })
  }
}



