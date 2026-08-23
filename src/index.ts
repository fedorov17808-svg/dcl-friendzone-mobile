import { engine } from '@dcl/sdk/ecs'
import { Environment } from './environment'
import { GameManager } from './gameState'
import { AudioManager } from './audio'
import { gameLoopSystem, visualAnimationSystem } from './systems'
import { setupUi } from './ui'

export function main() {
  console.log('🎮 Initializing Friendzone Party Royale...')

  // 1. Initialize Audio & Environment
  AudioManager.init()
  Environment.init()

  // 2. Initialize Game Systems & State
  GameManager.init()

  // 3. Register ECS Systems
  engine.addSystem(gameLoopSystem)
  engine.addSystem(visualAnimationSystem)

  // 4. Mount Mobile React-ECS UI
  setupUi()

  console.log('✨ Friendzone Party Royale initialized successfully!')
}
