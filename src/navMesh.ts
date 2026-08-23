import { Vector3 } from '@dcl/sdk/math'

export type NavNode = {
  id: string
  position: Vector3
  neighbors: string[]
}

/**
 * 3D NavMesh Waypoint Graph for intelligent, smooth obstacle avoidance
 * Prevents the 3D companion from clipping through sofas, bars, DJ booth, or pillars.
 */
export class NavMeshManager {
  public static nodes: Map<string, NavNode> = new Map()

  public static init() {
    this.nodes.clear()

    const waypointDefinitions: { id: string; x: number; y: number; z: number; neighbors: string[] }[] = [
      // 1. Social Plaza Central Nodes
      { id: 'plaza_center', x: 16.0, y: 0.1, z: 8.0, neighbors: ['lounge_left', 'lounge_right', 'bar_front', 'arena_ramp_foot', 'dj_approach', 'photo_approach'] },
      { id: 'lounge_left', x: 10.5, y: 0.1, z: 5.5, neighbors: ['plaza_center', 'wardrobe_approach', 'bar_front'] },
      { id: 'lounge_right', x: 21.5, y: 0.1, z: 5.5, neighbors: ['plaza_center', 'bar_front', 'photo_approach'] },
      { id: 'bar_front', x: 16.0, y: 0.1, z: 3.8, neighbors: ['lounge_left', 'lounge_right', 'plaza_center'] },
      { id: 'wardrobe_approach', x: 8.5, y: 0.1, z: 6.8, neighbors: ['lounge_left', 'dj_approach'] },

      // 2. DJ & Friend-O-Meter Approach Nodes
      { id: 'dj_approach', x: 7.5, y: 0.1, z: 8.0, neighbors: ['plaza_center', 'wardrobe_approach', 'friend_meter_approach'] },
      { id: 'friend_meter_approach', x: 7.5, y: 0.1, z: 16.0, neighbors: ['dj_approach', 'friend_pad_a', 'friend_pad_b'] },
      { id: 'friend_pad_a', x: 5.0, y: 0.1, z: 17.5, neighbors: ['friend_meter_approach'] },
      { id: 'friend_pad_b', x: 5.0, y: 0.1, z: 14.5, neighbors: ['friend_meter_approach'] },

      // 3. Photobooth Approach Nodes
      { id: 'photo_approach', x: 24.5, y: 0.1, z: 10.0, neighbors: ['plaza_center', 'lounge_right', 'photo_stage'] },
      { id: 'photo_stage', x: 27.0, y: 0.1, z: 16.0, neighbors: ['photo_approach'] },

      // 4. Arena Navigation Nodes
      { id: 'arena_ramp_foot', x: 16.0, y: 0.1, z: 8.8, neighbors: ['plaza_center', 'arena_ramp_top'] },
      { id: 'arena_ramp_top', x: 16.0, y: 1.5, z: 11.5, neighbors: ['arena_ramp_foot', 'arena_center', 'arena_left', 'arena_right'] },
      { id: 'arena_center', x: 16.0, y: 1.5, z: 19.5, neighbors: ['arena_ramp_top', 'arena_left', 'arena_right', 'arena_north'] },
      { id: 'arena_left', x: 9.5, y: 1.5, z: 19.5, neighbors: ['arena_center', 'arena_ramp_top'] },
      { id: 'arena_right', x: 22.5, y: 1.5, z: 19.5, neighbors: ['arena_center', 'arena_ramp_top'] },
      { id: 'arena_north', x: 16.0, y: 1.5, z: 27.0, neighbors: ['arena_center'] }
    ]

    for (const w of waypointDefinitions) {
      this.nodes.set(w.id, {
        id: w.id,
        position: Vector3.create(w.x, w.y, w.z),
        neighbors: w.neighbors
      })
    }
  }

  /**
   * Finds the closest NavNode to any arbitrary 3D position.
   */
  public static getNearestNode(pos: Vector3): NavNode {
    if (this.nodes.size === 0) this.init()

    let closestNode: NavNode = this.nodes.get('plaza_center')!
    let minDistance = Infinity

    for (const node of this.nodes.values()) {
      const d = Vector3.distance(pos, node.position)
      if (d < minDistance) {
        minDistance = d
        closestNode = node
      }
    }

    return closestNode
  }

  /**
   * Calculates the shortest sequence of waypoints from start to target using Breadth-First Search (BFS).
   */
  public static findPath(fromPos: Vector3, toPos: Vector3): Vector3[] {
    if (this.nodes.size === 0) this.init()

    // If already in direct line of sight or very close (< 3m), move directly
    if (Vector3.distance(fromPos, toPos) < 2.8) {
      return [toPos]
    }

    const startNode = this.getNearestNode(fromPos)
    const endNode = this.getNearestNode(toPos)

    if (startNode.id === endNode.id) {
      return [toPos]
    }

    // BFS Queue
    const queue: { nodeId: string; path: string[] }[] = [{ nodeId: startNode.id, path: [startNode.id] }]
    const visited = new Set<string>([startNode.id])

    while (queue.length > 0) {
      const { nodeId, path } = queue.shift()!

      if (nodeId === endNode.id) {
        // Path found! Map node IDs back to 3D positions
        const waypoints = path.map(id => this.nodes.get(id)!.position)
        waypoints.push(toPos)
        return waypoints
      }

      const node = this.nodes.get(nodeId)
      if (node) {
        for (const neighborId of node.neighbors) {
          if (!visited.has(neighborId)) {
            visited.add(neighborId)
            queue.push({ nodeId: neighborId, path: [...path, neighborId] })
          }
        }
      }
    }

    // Fallback direct movement if no graph connection
    return [toPos]
  }
}
