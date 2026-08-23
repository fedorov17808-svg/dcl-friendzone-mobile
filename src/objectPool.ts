import { engine, Entity, Transform, MeshRenderer, Material } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'

export type PooledObject = {
  entity: Entity
  inUse: boolean
  lifespan: number
  maxLifespan: number
  velocity: Vector3
}

/**
 * High-Performance Object Pool to guarantee 60 FPS on mobile devices
 * Prevents GC pauses from continuous entity allocation/destruction.
 */
export class ObjectPool {
  private static pool: PooledObject[] = []
  private static readonly POOL_SIZE = 24

  public static init() {
    if (this.pool.length > 0) return

    for (let i = 0; i < this.POOL_SIZE; i++) {
      const ent = engine.addEntity()
      Transform.create(ent, {
        position: Vector3.create(0, -20, 0),
        scale: Vector3.Zero()
      })
      MeshRenderer.setBox(ent)
      Material.setPbrMaterial(ent, {
        albedoColor: Color4.create(1, 1, 1, 0.8),
        emissiveColor: Color4.fromHexString('#00f0ff'),
        emissiveIntensity: 1.5
      })

      this.pool.push({
        entity: ent,
        inUse: false,
        lifespan: 0,
        maxLifespan: 1.0,
        velocity: Vector3.Zero()
      })
    }
  }

  public static spawn(pos: Vector3, velocity: Vector3, colorHex: string = '#00f0ff', lifespan: number = 1.2): Entity | null {
    if (this.pool.length === 0) this.init()

    const item = this.pool.find(p => !p.inUse)
    if (!item) return null

    item.inUse = true
    item.lifespan = lifespan
    item.maxLifespan = lifespan
    item.velocity = velocity

    Transform.createOrReplace(item.entity, {
      position: pos,
      scale: Vector3.create(0.18, 0.18, 0.18)
    })

    Material.setPbrMaterial(item.entity, {
      albedoColor: Color4.fromHexString(colorHex),
      emissiveColor: Color4.fromHexString(colorHex),
      emissiveIntensity: 2.0
    })

    return item.entity
  }

  public static update(dt: number) {
    for (const item of this.pool) {
      if (item.inUse) {
        item.lifespan -= dt
        if (item.lifespan <= 0) {
          item.inUse = false
          Transform.createOrReplace(item.entity, {
            position: Vector3.create(0, -20, 0),
            scale: Vector3.Zero()
          })
        } else {
          const t = Transform.getMutableOrNull(item.entity)
          if (t) {
            t.position.x += item.velocity.x * dt
            t.position.y += item.velocity.y * dt
            t.position.z += item.velocity.z * dt

            const progress = item.lifespan / item.maxLifespan
            t.scale = Vector3.create(0.18 * progress, 0.18 * progress, 0.18 * progress)
          }
        }
      }
    }
  }
}
