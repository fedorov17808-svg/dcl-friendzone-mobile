import { engine, Transform, Material } from '@dcl/sdk/ecs'
import { Color4, Quaternion, Vector3 } from '@dcl/sdk/math'
import { movePlayerTo } from '~system/RestrictedActions'
import { GameManager } from './gameState'
import { FriendOMeter } from './friendOMeter'
import { Environment } from './environment'
import { ConfettiManager } from './confetti'


let totalTime = 0
let lastTeleportTime = 0

/**
 * Main game state machine update tick
 */
export function gameLoopSystem(dt: number) {
  GameManager.update(dt)

  // Safety net: Auto-rescue player if they ever fall below the map floor
  const playerTransform = Transform.getOrNull(engine.PlayerEntity)
  if (playerTransform && playerTransform.position.y < -0.5) {
    const now = Date.now()
    if (now - lastTeleportTime > 1500) {
      lastTeleportTime = now
      try {
        movePlayerTo({
          newRelativePosition: Vector3.create(16, 1.5, 4.0),
          cameraTarget: Vector3.create(16, 2.0, 16.0)
        })
      } catch (e) {
        console.log('Safety rescue: ', e)
      }
    }
  }
}

/**
 * Visual effects animation system (floating heart pulse, disco equalizer, photo flash fade)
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

  // 4. Update 3D Celebration Confetti particles
  ConfettiManager.update(dt)
}


