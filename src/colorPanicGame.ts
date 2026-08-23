import {
  engine,
  Entity,
  Transform,
  MeshRenderer,
  MeshCollider,
  Material
} from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { TILE_COLORS, TileColorInfo } from './types'
import { AudioManager } from './audio'
import { SyncedGameState, SyncedRoundPhase } from './syncClock'

export type ArenaTile = {
  entity: Entity
  colorInfo: TileColorInfo
  originalPos: Vector3
  isDropped: boolean
}

export class ColorPanicGame {
  public static tiles: ArenaTile[] = []
  public static isRoundActive: boolean = false
  public static currentTargetColor: TileColorInfo | null = null
  public static lastAppliedEpoch: number = -1
  public static lastAppliedPhase: SyncedRoundPhase | null = null

  public static readonly TILE_SIZE = 2.7
  public static readonly TILE_HEIGHT = 0.4
  public static readonly ARENA_HEIGHT = 1.5

  public static init() {
    this.createGrid()
  }

  private static createGrid() {
    // 4x4 Grid = 16 Tiles
    const gridSize = 4
    const tileSize = this.TILE_SIZE
    const gap = 0.3
    const originX = 16 - ((gridSize * (tileSize + gap) - gap) / 2) + tileSize / 2
    const originZ = 17 - ((gridSize * (tileSize + gap) - gap) / 2) + tileSize / 2
    const heightY = this.ARENA_HEIGHT

    this.tiles = []

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const posX = originX + col * (tileSize + gap)
        const posZ = originZ + row * (tileSize + gap)
        const pos = Vector3.create(posX, heightY, posZ)

        const tileEnt = engine.addEntity()
        Transform.create(tileEnt, {
          position: pos,
          scale: Vector3.create(tileSize, this.TILE_HEIGHT, tileSize)
        })
        MeshRenderer.setBox(tileEnt)
        MeshCollider.setBox(tileEnt)

        const defaultColor = TILE_COLORS[(row * gridSize + col) % TILE_COLORS.length]
        Material.setPbrMaterial(tileEnt, {
          albedoColor: defaultColor.color,
          emissiveColor: defaultColor.color,
          emissiveIntensity: 0.35,
          metallic: 0.2,
          roughness: 0.3
        })

        this.tiles.push({
          entity: tileEnt,
          colorInfo: defaultColor,
          originalPos: pos,
          isDropped: false
        })
      }
    }
  }

  /**
   * Deterministically applies the globally synchronized game state to the 3D tile grid.
   */
  public static applySyncedState(state: SyncedGameState) {
    const isNewEpoch = state.epoch !== this.lastAppliedEpoch
    const isNewPhase = state.phase !== this.lastAppliedPhase
    this.currentTargetColor = state.targetColor

    // Update layout if new epoch or entering HINT phase
    if (isNewEpoch || (isNewPhase && state.phase === SyncedRoundPhase.HINT)) {
      this.tiles.forEach((tile, index) => {
        const colorIndex = state.tileColorIndices[index] ?? 0
        const chosenColor = TILE_COLORS[colorIndex]
        tile.colorInfo = chosenColor
        tile.isDropped = false

        Transform.createOrReplace(tile.entity, {
          position: tile.originalPos,
          scale: Vector3.create(this.TILE_SIZE, this.TILE_HEIGHT, this.TILE_SIZE)
        })
        MeshCollider.setBox(tile.entity)
        Material.setPbrMaterial(tile.entity, {
          albedoColor: chosenColor.color,
          emissiveColor: chosenColor.color,
          emissiveIntensity: 0.35,
          metallic: 0.2,
          roughness: 0.3
        })
      })

      if (isNewPhase) {
        AudioManager.playRoundStart()
      }
    }

    // Danger Warning: pulse glow without overblooming
    if (state.phase === SyncedRoundPhase.DROP_WARNING) {
      const pulse = 0.4 + Math.sin(Date.now() * 0.015) * 0.25
      this.tiles.forEach(tile => {
        if (tile.colorInfo.id === state.targetColor.id) {
          Material.setPbrMaterial(tile.entity, {
            albedoColor: tile.colorInfo.color,
            emissiveColor: tile.colorInfo.color,
            emissiveIntensity: pulse,
            metallic: 0.3,
            roughness: 0.2
          })
        }
      })
    }

    // Drop phase: drop non-target tiles
    if (state.phase === SyncedRoundPhase.DROP && isNewPhase) {
      AudioManager.playDrop()
      this.tiles.forEach(tile => {
        if (tile.colorInfo.id !== state.targetColor.id) {
          tile.isDropped = true
          Transform.createOrReplace(tile.entity, {
            position: Vector3.create(tile.originalPos.x, -2, tile.originalPos.z),
            scale: Vector3.Zero()
          })
          MeshCollider.deleteFrom(tile.entity)
        } else {
          Material.setPbrMaterial(tile.entity, {
            albedoColor: tile.colorInfo.color,
            emissiveColor: tile.colorInfo.color,
            emissiveIntensity: 0.9,
            metallic: 0.4,
            roughness: 0.1
          })
        }
      })
    }

    // Celebration phase: restore all tiles
    if (state.phase === SyncedRoundPhase.CELEBRATION && isNewPhase) {
      AudioManager.playCelebration()
      this.restoreAllTiles()
    }

    this.lastAppliedEpoch = state.epoch
    this.lastAppliedPhase = state.phase
  }

  public static restoreAllTiles() {
    this.tiles.forEach(tile => {
      tile.isDropped = false
      Transform.createOrReplace(tile.entity, {
        position: tile.originalPos,
        scale: Vector3.create(this.TILE_SIZE, this.TILE_HEIGHT, this.TILE_SIZE)
      })
      MeshCollider.setBox(tile.entity)
      Material.setPbrMaterial(tile.entity, {
        albedoColor: tile.colorInfo.color,
        emissiveColor: tile.colorInfo.color,
        emissiveIntensity: 0.35,
        metallic: 0.2,
        roughness: 0.3
      })
    })
  }

  public static isPlayerInArena(playerPos: Vector3): boolean {
    return playerPos.x >= 7.5 && playerPos.x <= 24.5 && playerPos.z >= 9.5 && playerPos.z <= 24.5
  }

  public static isPlayerOnSafeTile(playerPos: Vector3): boolean {
    if (!this.isPlayerInArena(playerPos)) return false
    if (playerPos.y < 1.0) return false

    for (const tile of this.tiles) {
      if (!tile.isDropped) {
        const dx = Math.abs(playerPos.x - tile.originalPos.x)
        const dz = Math.abs(playerPos.z - tile.originalPos.z)
        if (dx <= 1.4 && dz <= 1.4) {
          return true
        }
      }
    }
    return false
  }
}

