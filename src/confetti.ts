import {
  engine,
  Entity,
  Transform,
  MeshRenderer,
  Material
} from '@dcl/sdk/ecs'
import { Color4, Quaternion, Vector3 } from '@dcl/sdk/math'

type Particle = {
  entity: Entity
  velocity: Vector3
  rotSpeed: Vector3
  active: boolean
}

export class ConfettiManager {
  private static particles: Particle[] = []
  private static isInitialized: boolean = false
  public static burstTimer: number = 0

  public static init() {
    if (this.isInitialized) return
    this.isInitialized = true

    const colors = [
      { hex: '#ffe600', emissive: '#ffd700' }, // Gold
      { hex: '#ff007f', emissive: '#ff007f' }, // Hot Pink
      { hex: '#00f0ff', emissive: '#00f0ff' }, // Neon Cyan
      { hex: '#33ff66', emissive: '#00ff44' }  // Lime Green
    ]

    for (let i = 0; i < 24; i++) {
      const ent = engine.addEntity()
      Transform.create(ent, {
        position: Vector3.create(16, -10, 16), // Hidden below ground
        scale: Vector3.create(0.18, 0.18, 0.18)
      })
      MeshRenderer.setBox(ent)
      const color = colors[i % colors.length]
      Material.setPbrMaterial(ent, {
        albedoColor: Color4.fromHexString(color.hex),
        emissiveColor: Color4.fromHexString(color.emissive),
        emissiveIntensity: 3.5
      })

      this.particles.push({
        entity: ent,
        velocity: Vector3.Zero(),
        rotSpeed: Vector3.create(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8
        ),
        active: false
      })
    }
  }

  /**
   * Spawns an explosion of 24 glowing 3D confetti particles from an origin position.
   */
  public static burst(origin: Vector3 = Vector3.create(16, 4, 17)) {
    if (!this.isInitialized) this.init()
    this.burstTimer = 3.5

    for (const p of this.particles) {
      p.active = true
      const angle = Math.random() * Math.PI * 2
      const radius = 2 + Math.random() * 4
      const upwardSpeed = 4 + Math.random() * 5
      p.velocity = Vector3.create(
        Math.cos(angle) * radius,
        upwardSpeed,
        Math.sin(angle) * radius
      )

      Transform.createOrReplace(p.entity, {
        position: Vector3.create(origin.x, origin.y, origin.z),
        scale: Vector3.create(0.2, 0.2, 0.2),
        rotation: Quaternion.fromEulerDegrees(
          Math.random() * 360,
          Math.random() * 360,
          Math.random() * 360
        )
      })
    }
  }

  public static update(dt: number) {
    if (!this.isInitialized || this.burstTimer <= 0) return

    this.burstTimer -= dt
    const gravity = -6.5 // Downward pull

    for (const p of this.particles) {
      if (!p.active) continue
      const t = Transform.getMutableOrNull(p.entity)
      if (!t) continue

      // Apply physics velocity & drag
      const newVx = p.velocity.x * 0.98
      const newVy = p.velocity.y + gravity * dt
      const newVz = p.velocity.z * 0.98
      p.velocity = Vector3.create(newVx, newVy, newVz)

      const curPos = t.position
      t.position = Vector3.create(
        curPos.x + newVx * dt,
        curPos.y + newVy * dt,
        curPos.z + newVz * dt
      )


      // Rotate particle
      const curEuler = Quaternion.toEulerAngles(t.rotation)
      t.rotation = Quaternion.fromEulerDegrees(
        curEuler.x + p.rotSpeed.x,
        curEuler.y + p.rotSpeed.y,
        curEuler.z + p.rotSpeed.z
      )

      // Hide particle if on ground
      if (t.position.y <= 0.2 || this.burstTimer <= 0) {
        t.position.y = -10
        p.active = false
      }
    }
  }
}
