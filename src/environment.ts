import {
  engine,
  Entity,
  Transform,
  MeshRenderer,
  MeshCollider,
  Material,
  TextShape,
  Billboard,
  BillboardMode,
  pointerEventsSystem,
  InputAction
} from '@dcl/sdk/ecs'
import { Color4, Quaternion, Vector3 } from '@dcl/sdk/math'
import { movePlayerTo } from '~system/RestrictedActions'
import { HapticManager } from './haptics'
import { AudioManager } from './audio'


export class Environment {
  public static arenaScreenEntity: Entity
  public static arenaTextEntity: Entity
  public static photoFlashEntity: Entity | null = null
  public static photoFlashAlpha: number = 0
  public static laserBeamEntity: Entity | null = null
  public static djEqualizerBars: Entity[] = []
  public static vipGateEntity: Entity | null = null
  public static floatingHoloEntity: Entity | null = null


  public static init() {
    // 1. Ultra-Solid Base Ground (2m thick to prevent ANY clipping through floor)
    const baseGround = engine.addEntity()
    Transform.create(baseGround, {
      position: Vector3.create(16, -1.0, 16),
      scale: Vector3.create(32, 2.0, 32)
    })
    MeshRenderer.setBox(baseGround)
    MeshCollider.setBox(baseGround)
    Material.setPbrMaterial(baseGround, {
      albedoColor: Color4.fromHexString('#0f0d1a'),
      metallic: 0.7,
      roughness: 0.4
    })

    // 2. Perimeter Invisible Collision Barriers (Prevent falling off the map)
    this.createPerimeterBarriers()

    // 3. Cyberpunk Floor Accents & Neon Runways
    this.createFloorGrid()

    // 4. Arena Stage & Bounce Floor
    this.createArenaStructure()

    // 5. Lounge & Spectator Balcony
    this.createLoungeArea()

    // 6. 3D Floating Jumbotron Billboard
    this.createJumbotron()

    // 7. Photobooth Selfie Stage
    this.createPhotobooth()

    // 8. DJ Cyber Booth & Equalizer
    this.createDJBooth()

    // 9. Friend-O-Meter Connection Beam
    this.createLaserBeam()
  }

  private static createLaserBeam() {
    this.laserBeamEntity = engine.addEntity()
    Transform.create(this.laserBeamEntity, {
      position: Vector3.create(5, 0.4, 16),
      scale: Vector3.create(0.12, 0.12, 3.0),
      rotation: Quaternion.fromEulerDegrees(0, 0, 0)
    })
    MeshRenderer.setCylinder(this.laserBeamEntity)
    Material.setPbrMaterial(this.laserBeamEntity, {
      albedoColor: Color4.create(1, 0, 0.8, 0.8),
      emissiveColor: Color4.fromHexString('#ff00cc'),
      emissiveIntensity: 3.0
    })
  }

  private static createPerimeterBarriers() {
    const walls = [
      { pos: Vector3.create(16, 5, 0), scale: Vector3.create(32, 10, 0.5) },
      { pos: Vector3.create(16, 5, 32), scale: Vector3.create(32, 10, 0.5) },
      { pos: Vector3.create(0, 5, 16), scale: Vector3.create(0.5, 10, 32) },
      { pos: Vector3.create(32, 5, 16), scale: Vector3.create(0.5, 10, 32) }
    ]

    for (const w of walls) {
      const wallEnt = engine.addEntity()
      Transform.create(wallEnt, { position: w.pos, scale: w.scale })
      MeshCollider.setBox(wallEnt)
    }
  }

  private static createFloorGrid() {
    // Perimeter neon curbs
    const curbs = [
      { pos: Vector3.create(16, 0.15, 0.5), scale: Vector3.create(31.8, 0.3, 0.4) },
      { pos: Vector3.create(16, 0.15, 31.5), scale: Vector3.create(31.8, 0.3, 0.4) },
      { pos: Vector3.create(0.5, 0.15, 16), scale: Vector3.create(0.4, 0.3, 31.8) },
      { pos: Vector3.create(31.5, 0.15, 16), scale: Vector3.create(0.4, 0.3, 31.8) }
    ]

    for (const c of curbs) {
      const curbEnt = engine.addEntity()
      Transform.create(curbEnt, { position: c.pos, scale: c.scale })
      MeshRenderer.setBox(curbEnt)
      MeshCollider.setBox(curbEnt)
      Material.setPbrMaterial(curbEnt, {
        albedoColor: Color4.fromHexString('#ff007f'),
        emissiveColor: Color4.fromHexString('#ff007f'),
        emissiveIntensity: 0.45
      })
    }

    // Runway Line from Lounge to Arena
    const runway = engine.addEntity()
    Transform.create(runway, {
      position: Vector3.create(16, 0.02, 9),
      scale: Vector3.create(2.5, 0.05, 7)
    })
    MeshRenderer.setBox(runway)
    Material.setPbrMaterial(runway, {
      albedoColor: Color4.fromHexString('#00f0ff'),
      emissiveColor: Color4.fromHexString('#00d4ff'),
      emissiveIntensity: 0.4
    })
  }

  private static createArenaStructure() {
    // Grand Bounce Pit Base (20x20m underneath the 6x6 Arena)
    const pitFloor = engine.addEntity()
    Transform.create(pitFloor, {
      position: Vector3.create(16, 0.1, 19.5),
      scale: Vector3.create(20, 0.4, 20)
    })
    MeshRenderer.setBox(pitFloor)
    MeshCollider.setBox(pitFloor)
    Material.setPbrMaterial(pitFloor, {
      albedoColor: Color4.fromHexString('#1e0b36'),
      emissiveColor: Color4.fromHexString('#3b0764'),
      emissiveIntensity: 0.3,
      metallic: 0.6,
      roughness: 0.4
    })

    // Neon Bounce Super-Trampoline (Jump-Pad) at center of the pit
    const jumpPad = engine.addEntity()
    Transform.create(jumpPad, {
      position: Vector3.create(16, 0.32, 19.5),
      scale: Vector3.create(5.5, 0.15, 5.5)
    })
    MeshRenderer.setBox(jumpPad)
    MeshCollider.setBox(jumpPad)
    Material.setPbrMaterial(jumpPad, {
      albedoColor: Color4.fromHexString('#00f0ff'),
      emissiveColor: Color4.fromHexString('#00f0ff'),
      emissiveIntensity: 1.8,
      metallic: 0.2,
      roughness: 0.3
    })

    pointerEventsSystem.onPointerDown(
      {
        entity: jumpPad,
        opts: {
          button: InputAction.IA_POINTER,
          hoverText: '🚀 Launch back to Arena!'
        }
      },
      () => {
        try {
          movePlayerTo({
            newRelativePosition: Vector3.create(16, 1.8, 9.2),
            cameraTarget: Vector3.create(16, 2.0, 19.5)
          })
        } catch (_) {}
        AudioManager.playRoundStart()
        HapticManager.success()
      }
    )

    // Arena 4 Corner Grand Cyber Pillars
    const pillarPositions = [
      Vector3.create(6, 3.5, 9.8),
      Vector3.create(26, 3.5, 9.8),
      Vector3.create(6, 3.5, 29.2),
      Vector3.create(26, 3.5, 29.2)
    ]

    pillarPositions.forEach((pos, idx) => {
      const pillar = engine.addEntity()
      Transform.create(pillar, {
        position: pos,
        scale: Vector3.create(1.0, 7.5, 1.0)
      })
      MeshRenderer.setBox(pillar)
      MeshCollider.setBox(pillar)
      Material.setPbrMaterial(pillar, {
        albedoColor: Color4.fromHexString('#1e1b4b'),
        metallic: 0.8,
        roughness: 0.3
      })

      // Top crystal
      const crystal = engine.addEntity()
      Transform.create(crystal, {
        position: Vector3.create(pos.x, pos.y + 4.0, pos.z),
        scale: Vector3.create(0.9, 0.9, 0.9),
        rotation: Quaternion.fromEulerDegrees(45, 45, 0)
      })
      MeshRenderer.setBox(crystal)
      Material.setPbrMaterial(crystal, {
        albedoColor: idx % 2 === 0 ? Color4.fromHexString('#00f0ff') : Color4.fromHexString('#ff007f'),
        emissiveColor: idx % 2 === 0 ? Color4.fromHexString('#00f0ff') : Color4.fromHexString('#ff007f'),
        emissiveIntensity: 0.8
      })
    })

    // Wide Entrance Ramp onto the 6x6 Arena
    const ramp = engine.addEntity()
    Transform.create(ramp, {
      position: Vector3.create(16, 0.8, 9.2),
      scale: Vector3.create(4.5, 0.3, 2.8),
      rotation: Quaternion.fromEulerDegrees(-16, 0, 0)
    })
    MeshRenderer.setBox(ramp)
    MeshCollider.setBox(ramp)
    Material.setPbrMaterial(ramp, {
      albedoColor: Color4.fromHexString('#0284c7'),
      emissiveColor: Color4.fromHexString('#0369a1'),
      emissiveIntensity: 0.3,
      metallic: 0.4,
      roughness: 0.5
    })
  }

  private static createLoungeArea() {
    // Flush Solid Lounge Platform Deck (0.1m height so no avatar ever clips or sinks)
    const loungeDeck = engine.addEntity()
    Transform.create(loungeDeck, {
      position: Vector3.create(16, 0.05, 4.5),
      scale: Vector3.create(24, 0.1, 8.5)
    })
    MeshRenderer.setBox(loungeDeck)
    MeshCollider.setBox(loungeDeck)
    Material.setPbrMaterial(loungeDeck, {
      albedoColor: Color4.fromHexString('#1e1b2e'),
      metallic: 0.3,
      roughness: 0.6
    })

    // Welcome Arch with balanced neon glow
    const archTop = engine.addEntity()
    Transform.create(archTop, {
      position: Vector3.create(16, 4.2, 7.8),
      scale: Vector3.create(8, 0.4, 0.4)
    })
    MeshRenderer.setBox(archTop)
    Material.setPbrMaterial(archTop, {
      albedoColor: Color4.fromHexString('#ec4899'),
      emissiveColor: Color4.fromHexString('#db2777'),
      emissiveIntensity: 0.6
    })

    const archPostL = engine.addEntity()
    Transform.create(archPostL, {
      position: Vector3.create(12, 2.3, 7.8),
      scale: Vector3.create(0.4, 3.8, 0.4)
    })
    MeshRenderer.setBox(archPostL)
    Material.setPbrMaterial(archPostL, {
      albedoColor: Color4.fromHexString('#ec4899'),
      emissiveColor: Color4.fromHexString('#db2777'),
      emissiveIntensity: 0.6
    })

    const archPostR = engine.addEntity()
    Transform.create(archPostR, {
      position: Vector3.create(20, 2.3, 7.8),
      scale: Vector3.create(0.4, 3.8, 0.4)
    })
    MeshRenderer.setBox(archPostR)
    Material.setPbrMaterial(archPostR, {
      albedoColor: Color4.fromHexString('#ec4899'),
      emissiveColor: Color4.fromHexString('#db2777'),
      emissiveIntensity: 0.6
    })

    // Sign Text
    const archSign = engine.addEntity()
    Transform.create(archSign, {
      position: Vector3.create(16, 4.9, 7.8)
    })
    TextShape.create(archSign, {
      text: '💖 FRIENDZONE LOUNGE 💖',
      fontSize: 4,
      textColor: Color4.fromHexString('#ffffff')
    })
    Billboard.create(archSign, {
      billboardMode: BillboardMode.BM_Y
    })

    // Wardrobe Mannequin Display Stage (Lounge Left Podium)
    const wardrobePodium = engine.addEntity()
    Transform.create(wardrobePodium, {
      position: Vector3.create(8.5, 0.15, 6.2),
      scale: Vector3.create(2.4, 0.3, 2.4)
    })
    MeshRenderer.setCylinder(wardrobePodium)
    MeshCollider.setCylinder(wardrobePodium)
    Material.setPbrMaterial(wardrobePodium, {
      albedoColor: Color4.fromHexString('#ff00aa'),
      emissiveColor: Color4.fromHexString('#ff00aa'),
      emissiveIntensity: 1.2
    })

    // Floating Neon Hologram Crystal above Lounge Arch
    this.floatingHoloEntity = engine.addEntity()
    Transform.create(this.floatingHoloEntity, {
      position: Vector3.create(16, 6.2, 7.8),
      scale: Vector3.create(0.7, 0.7, 0.7),
      rotation: Quaternion.fromEulerDegrees(45, 45, 0)
    })
    MeshRenderer.setBox(this.floatingHoloEntity)
    Material.setPbrMaterial(this.floatingHoloEntity, {
      albedoColor: Color4.fromHexString('#ff00d4'),
      emissiveColor: Color4.fromHexString('#ff00d4'),
      emissiveIntensity: 2.4,
      metallic: 0.9,
      roughness: 0.1
    })

    // Sofas (Dark Purple velvet with interactive seating)
    const sofaPositions = [
      { pos: Vector3.create(9.5, 0.45, 4), rot: 90 },
      { pos: Vector3.create(22.5, 0.45, 4), rot: -90 }
    ]

    sofaPositions.forEach(s => {
      const sofa = engine.addEntity()
      Transform.create(sofa, {
        position: s.pos,
        scale: Vector3.create(3.2, 0.6, 1.4),
        rotation: Quaternion.fromEulerDegrees(0, s.rot, 0)
      })
      MeshRenderer.setBox(sofa)
      MeshCollider.setBox(sofa)
      Material.setPbrMaterial(sofa, {
        albedoColor: Color4.fromHexString('#312e81'),
        emissiveColor: Color4.fromHexString('#1e1b4b'),
        emissiveIntensity: 0.1,
        roughness: 0.8
      })

      pointerEventsSystem.onPointerDown(
        {
          entity: sofa,
          opts: {
            button: InputAction.IA_POINTER,
            hoverText: '🛋️ Relax on Velvet Sofa (+15 Stars)'
          }
        },
        () => {
          try {
            movePlayerTo({
              newRelativePosition: Vector3.create(s.pos.x, 0.8, s.pos.z)
            })
          } catch (_) {}
          AudioManager.playCelebration()
          HapticManager.success()
        }
      )
    })

    // Bar Counter
    const bar = engine.addEntity()
    Transform.create(bar, {
      position: Vector3.create(16, 0.6, 2.2),
      scale: Vector3.create(6, 0.8, 1.2)
    })
    MeshRenderer.setBox(bar)
    MeshCollider.setBox(bar)
    Material.setPbrMaterial(bar, {
      albedoColor: Color4.fromHexString('#0f172a'),
      emissiveColor: Color4.fromHexString('#059669'),
      emissiveIntensity: 0.25,
      roughness: 0.3
    })
  }

  private static createJumbotron() {
    this.arenaScreenEntity = engine.addEntity()
    Transform.create(this.arenaScreenEntity, {
      position: Vector3.create(16, 9.2, 19.5),
      scale: Vector3.create(11, 3.2, 0.3)
    })
    MeshRenderer.setBox(this.arenaScreenEntity)
    Material.setPbrMaterial(this.arenaScreenEntity, {
      albedoColor: Color4.fromHexString('#0a071b'),
      emissiveColor: Color4.fromHexString('#1e123d'),
      emissiveIntensity: 0.5
    })
    Billboard.create(this.arenaScreenEntity, {
      billboardMode: BillboardMode.BM_Y
    })

    this.arenaTextEntity = engine.addEntity()
    Transform.create(this.arenaTextEntity, {
      position: Vector3.create(16, 9.2, 19.3)
    })
    TextShape.create(this.arenaTextEntity, {
      text: 'FRIENDZONE ARENA\nSYNCING MULTIPLAYER...',
      fontSize: 4.5,
      textColor: Color4.fromHexString('#00f0ff')
    })
    Billboard.create(this.arenaTextEntity, {
      billboardMode: BillboardMode.BM_Y
    })
  }

  public static updateJumbotron(text: string, color: Color4 = Color4.fromHexString('#00f0ff')) {
    if (this.arenaTextEntity) {
      TextShape.createOrReplace(this.arenaTextEntity, {
        text: text,
        fontSize: 4.8,
        textColor: color
      })
    }
  }

  private static createPhotobooth() {
    const photoStage = engine.addEntity()
    Transform.create(photoStage, {
      position: Vector3.create(27, 0.1, 16),
      scale: Vector3.create(4.5, 0.2, 4.5)
    })
    MeshRenderer.setBox(photoStage)
    MeshCollider.setBox(photoStage)
    Material.setPbrMaterial(photoStage, {
      albedoColor: Color4.fromHexString('#4c0519'),
      emissiveColor: Color4.fromHexString('#881337'),
      emissiveIntensity: 0.3
    })

    const frame = engine.addEntity()
    Transform.create(frame, {
      position: Vector3.create(27, 2.3, 17.8),
      scale: Vector3.create(3.4, 3.4, 0.2)
    })
    MeshRenderer.setBox(frame)
    Material.setPbrMaterial(frame, {
      albedoColor: Color4.fromHexString('#f43f5e'),
      emissiveColor: Color4.fromHexString('#f43f5e'),
      emissiveIntensity: 0.6
    })

    const frameText = engine.addEntity()
    Transform.create(frameText, {
      position: Vector3.create(27, 4.2, 17.6)
    })
    TextShape.create(frameText, {
      text: '📸 BESTIES PHOTO-OP 📸',
      fontSize: 3,
      textColor: Color4.fromHexString('#ffffff')
    })
    Billboard.create(frameText, {
      billboardMode: BillboardMode.BM_Y
    })

    // Flash Plane
    this.photoFlashEntity = engine.addEntity()
    Transform.create(this.photoFlashEntity, {
      position: Vector3.create(27, 2.3, 17.2),
      scale: Vector3.create(3.2, 3.2, 0.1)
    })
    MeshRenderer.setPlane(this.photoFlashEntity)
    Material.setPbrMaterial(this.photoFlashEntity, {
      albedoColor: Color4.create(1, 1, 1, 0),
      emissiveColor: Color4.create(1, 1, 1, 1),
      emissiveIntensity: 0
    })
  }

  public static triggerPhotoFlash() {
    this.photoFlashAlpha = 1.0
    if (this.photoFlashEntity) {
      Material.setPbrMaterial(this.photoFlashEntity, {
        albedoColor: Color4.create(1, 1, 1, 0.9),
        emissiveColor: Color4.create(1, 1, 1, 1),
        emissiveIntensity: 5.0
      })
    }
  }

  private static createDJBooth() {
    const djStage = engine.addEntity()
    Transform.create(djStage, {
      position: Vector3.create(5, 0.1, 7.5),
      scale: Vector3.create(4.5, 0.2, 4.5)
    })
    MeshRenderer.setBox(djStage)
    MeshCollider.setBox(djStage)
    Material.setPbrMaterial(djStage, {
      albedoColor: Color4.fromHexString('#1e3a8a'),
      emissiveColor: Color4.fromHexString('#1e40af'),
      emissiveIntensity: 0.3
    })

    const djDeck = engine.addEntity()
    Transform.create(djDeck, {
      position: Vector3.create(5, 0.85, 7.5),
      scale: Vector3.create(2.2, 0.8, 1.2)
    })
    MeshRenderer.setBox(djDeck)
    Material.setPbrMaterial(djDeck, {
      albedoColor: Color4.fromHexString('#0f172a'),
      metallic: 0.9,
      roughness: 0.1
    })

    const djText = engine.addEntity()
    Transform.create(djText, {
      position: Vector3.create(5, 2.0, 7.5)
    })
    TextShape.create(djText, {
      text: '🎧 DJ META VIBES 🎧',
      fontSize: 2.8,
      textColor: Color4.fromHexString('#38bdf8')
    })
    Billboard.create(djText, {
      billboardMode: BillboardMode.BM_Y
    })

    // Create 4 Equalizer Neon Bars behind DJ Deck
    this.djEqualizerBars = []
    const barColors = ['#00f0ff', '#ff007f', '#ffe600', '#00ff88']
    for (let i = 0; i < 4; i++) {
      const bar = engine.addEntity()
      Transform.create(bar, {
        position: Vector3.create(3.8 + i * 0.8, 1.6, 6.2),
        scale: Vector3.create(0.4, 1.2, 0.2)
      })
      MeshRenderer.setBox(bar)
      Material.setPbrMaterial(bar, {
        albedoColor: Color4.fromHexString(barColors[i]),
        emissiveColor: Color4.fromHexString(barColors[i]),
        emissiveIntensity: 1.8
      })
      this.djEqualizerBars.push(bar)
    }
  }
}
