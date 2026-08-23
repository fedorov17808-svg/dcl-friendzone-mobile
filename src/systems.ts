import { engine, Transform, Material } from '@dcl/sdk/ecs'
import { Color4, Quaternion, Vector3 } from '@dcl/sdk/math'
import { movePlayerTo } from '~system/RestrictedActions'
import { GameManager } from './gameState'
import { FriendOMeter } from './friendOMeter'
import { Environment } from './environment'
import { WardrobeManager } from './wardrobeManager'
import { ConfettiManager } from './confetti'
import { NavMeshManager } from './navMesh'
import { ShopManager } from './shopManager'
import { ObjectPool } from './objectPool'


let totalTime = 0
let lastTeleportTime = 0
let trailTimer = 0

/**
 * Returns the exact 3D vertical attachment point for avatars based on floor geometry
 */
export function getElevationAt(x: number, z: number): number {
  // 1. Social Lounge Deck (Flush Floor at Y: 0.10m)
  if (z <= 8.8) {
    return 0.88
  }
  // 2. Ramp onto the Arena (x: 13.5 .. 18.5, z: 8.8 .. 11.5)
  if (z > 8.8 && z <= 11.5 && x >= 13.5 && x <= 18.5) {
    const progress = (z - 8.8) / 2.7
    return 0.88 + progress * 1.40
  }
  // 3. 6x6 Elevated Arena Tiles (Floor at Y: 1.50m)
  if (z > 11.5 && x >= 5.5 && x <= 26.5 && z <= 30.0) {
    return 2.28
  }
  // 4. Default Lounge Floor
  return 0.88
}

/**
 * Main game state machine update tick
 */
export function gameLoopSystem(dt: number) {
  GameManager.update(dt)

  // Safety net: Auto-rescue player if they ever fall below the map floor
  const playerTransform = Transform.getOrNull(engine.PlayerEntity)
  if (playerTransform) {
    const pos = playerTransform.position
    const now = Date.now()

    // 1. Automatic Trampoline Launch in Bounce Pit (Step on Jump Pad at center of 20x20m pit)
    if (pos.y < 0.8 && Math.abs(pos.x - 16) < 2.8 && Math.abs(pos.z - 19.5) < 2.8) {
      if (now - lastTeleportTime > 1200) {
        lastTeleportTime = now
        try {
          movePlayerTo({
            newRelativePosition: Vector3.create(16, 1.8, 9.2),
            cameraTarget: Vector3.create(16, 2.0, 19.5)
          })
        } catch (_) {}
      }
    }

    // 2. Out-of-Bounds & Safety Net Protection (Rescues player if teleported outside parcel 0,0)
    if (pos.x < 0.5 || pos.x > 31.5 || pos.z < 0.5 || pos.z > 31.5 || pos.y < -0.5) {
      if (now - lastTeleportTime > 800) {
        lastTeleportTime = now
        try {
          movePlayerTo({
            newRelativePosition: Vector3.create(16, 1.2, 5.0),
            cameraTarget: Vector3.create(16, 2.0, 16.0)
          })
          GameManager.showToast('🛡️ SCENE BOUNDARY GUARD: RETURNED TO ARENA!')
        } catch (e) {
          console.log('Safety rescue: ', e)
        }
      }
    }

    // 3. Smart NavMesh Companion Follower (Uses Waypoint Pathfinding around obstacles)
    if (WardrobeManager.playerCompanionEntity) {
      const compTransform = Transform.getMutableOrNull(WardrobeManager.playerCompanionEntity)
      if (compTransform) {
        const path = NavMeshManager.findPath(compTransform.position, pos)
        const nextWaypoint = path.length > 1 ? path[0] : pos

        const targetX = nextWaypoint.x + Math.sin(totalTime * 1.5) * 0.3 - 0.8
        const targetZ = nextWaypoint.z + Math.cos(totalTime * 1.5) * 0.3 - 0.8
        // Mathematically exact ground elevation calculation (zero floating, zero sinking)
        const targetY = getElevationAt(compTransform.position.x, compTransform.position.z)

        // Smooth NavMesh Lerp movement
        const speed = ShopManager.speedBoostTimer > 0 ? 5.5 : 4.0
        compTransform.position.x += (targetX - compTransform.position.x) * Math.min(1.0, dt * speed)
        compTransform.position.y += (targetY - compTransform.position.y) * Math.min(1.0, dt * 8.0)
        compTransform.position.z += (targetZ - compTransform.position.z) * Math.min(1.0, dt * speed)

        // Face the player
        const dx = pos.x - compTransform.position.x
        const dz = pos.z - compTransform.position.z
        const angle = Math.atan2(dx, dz) * (180 / Math.PI)
        compTransform.rotation = Quaternion.fromEulerDegrees(0, angle, 0)
      }
    }

    // 4. Rainbow Footstep Trail Particles (when unlocked in Shop)
    if (ShopManager.hasRainbowTrail) {
      trailTimer += dt
      if (trailTimer > 0.18) {
        trailTimer = 0
        const rainbowColors = ['#ff007f', '#00f0ff', '#ffe600', '#00ff88', '#b333ff']
        const chosenColor = rainbowColors[Math.floor(Math.random() * rainbowColors.length)]
        ObjectPool.spawn(
          Vector3.create(pos.x, pos.y + 0.05, pos.z),
          Vector3.create((Math.random() - 0.5) * 0.4, 0.2, (Math.random() - 0.5) * 0.4),
          chosenColor,
          0.8
        )
      }
    }

    // 5. Update Shop Power-ups (Neon Crown & Timers)
    ShopManager.update(dt, pos)
  }
}


/**
 * Visual effects animation system (floating heart pulse, disco equalizer, photo flash fade, ObjectPool)
 */
export function visualAnimationSystem(dt: number) {
  totalTime += dt

  // 1. Rotate and pulse the Friend-O-Meter heart
  if (FriendOMeter.heartEntity) {
    const mutableTransform = Transform.getMutableOrNull(FriendOMeter.heartEntity)
    if (mutableTransform) {
      mutableTransform.rotation = Quaternion.fromEulerDegrees(0, (totalTime * 45) % 360, 0)
      const scaleVal = 1.1 + Math.sin(totalTime * 3) * 0.15
      mutableTransform.scale = Vector3.create(scaleVal, scaleVal, scaleVal)
    }
  }

  // 2. Animate DJ Equalizer Bars (Cyber music rhythm)
  if (Environment.djEqualizerBars && Environment.djEqualizerBars.length > 0) {
    Environment.djEqualizerBars.forEach((bar, idx) => {
      const transform = Transform.getMutableOrNull(bar)
      if (transform) {
        const height = 0.6 + Math.abs(Math.sin(totalTime * 6 + idx * 1.5)) * 1.8
        transform.scale = Vector3.create(0.4, height, 0.2)
        transform.position.y = 1.2 + height / 2
      }
    })
  }

  // 3. Smooth Photo Flash Fade-Out
  if (Environment.photoFlashAlpha > 0) {
    Environment.photoFlashAlpha = Math.max(0, Environment.photoFlashAlpha - dt * 2.5)
    if (Environment.photoFlashEntity) {
      Material.setPbrMaterial(Environment.photoFlashEntity, {
        albedoColor: Color4.create(1, 1, 1, Environment.photoFlashAlpha * 0.9),
        emissiveColor: Color4.create(1, 1, 1, 1),
        emissiveIntensity: Environment.photoFlashAlpha * 5.0
      })
    }
  }

  // 4. Animate Floating Holographic Crystal (Sinusoidal bobbing & 3D spin)
  if (Environment.floatingHoloEntity) {
    const holoT = Transform.getMutableOrNull(Environment.floatingHoloEntity)
    if (holoT) {
      holoT.position = Vector3.create(16, 6.2 + Math.sin(totalTime * 2.2) * 0.18, 7.8)
      holoT.rotation = Quaternion.fromEulerDegrees(45, (totalTime * 50) % 360, 45)
    }
  }

  // 5. Update Confetti Particle Simulation & ObjectPool
  ConfettiManager.update(dt)
  ObjectPool.update(dt)
}

