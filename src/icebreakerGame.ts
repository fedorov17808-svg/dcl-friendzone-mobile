import { engine, Entity, Transform, MeshRenderer, Material } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { ICEBREAKER_QUESTIONS, IcebreakerQuestion } from './types'
import { AudioManager } from './audio'
import { Environment } from './environment'

export class IcebreakerGame {
  public static currentQuestion: IcebreakerQuestion | null = null
  public static isGameActive: boolean = false
  public static timer: number = 0
  public static phase: 'QUESTION' | 'REVEAL' | 'CLEARED' = 'CLEARED'
  public static optionAEntity: Entity | null = null
  public static optionBEntity: Entity | null = null

  public static init() {
    // 3D Visual Pad for Option A (Left Arena Side)
    this.optionAEntity = engine.addEntity()
    Transform.create(this.optionAEntity, {
      position: Vector3.create(12.5, -10, 17),
      scale: Vector3.create(5.5, 0.25, 11)
    })
    MeshRenderer.setBox(this.optionAEntity)
    Material.setPbrMaterial(this.optionAEntity, {
      albedoColor: Color4.fromHexString('#00d4ff'),
      emissiveColor: Color4.fromHexString('#00aaff'),
      emissiveIntensity: 1.5
    })

    // 3D Visual Pad for Option B (Right Arena Side)
    this.optionBEntity = engine.addEntity()
    Transform.create(this.optionBEntity, {
      position: Vector3.create(19.5, -10, 17),
      scale: Vector3.create(5.5, 0.25, 11)
    })
    MeshRenderer.setBox(this.optionBEntity)
    Material.setPbrMaterial(this.optionBEntity, {
      albedoColor: Color4.fromHexString('#ff007f'),
      emissiveColor: Color4.fromHexString('#ff0055'),
      emissiveIntensity: 1.5
    })
  }

  public static startQuestion(): IcebreakerQuestion {
    if (!this.optionAEntity || !this.optionBEntity) this.init()

    const q = ICEBREAKER_QUESTIONS[Math.floor(Math.random() * ICEBREAKER_QUESTIONS.length)]
    this.currentQuestion = q
    this.isGameActive = true
    this.phase = 'QUESTION'
    this.timer = 12.0

    AudioManager.playQuiz()

    // Show Option A & B floor highlights
    if (this.optionAEntity) {
      Transform.createOrReplace(this.optionAEntity, {
        position: Vector3.create(12.5, 0.25, 17),
        scale: Vector3.create(5.5, 0.25, 11)
      })
    }
    if (this.optionBEntity) {
      Transform.createOrReplace(this.optionBEntity, {
        position: Vector3.create(19.5, 0.25, 17),
        scale: Vector3.create(5.5, 0.25, 11)
      })
    }

    Environment.updateJumbotron(
      `🧠 DUO DILEMMA QUIZ!\n[LEFT] ${q.optionA.emoji} ${q.optionA.label}\nVS\n[RIGHT] ${q.optionB.emoji} ${q.optionB.label}`,
      Color4.fromHexString('#ffe600')
    )

    return q
  }

  public static update(dt: number, playerPos: Vector3, onComplete: (syncBonus: boolean) => void) {
    if (!this.isGameActive || !this.currentQuestion) return

    this.timer -= dt

    if (this.phase === 'QUESTION') {
      const sec = Math.max(0, Math.ceil(this.timer))
      const choice = this.getPlayerChoice(playerPos)
      const choiceEmoji = choice === 'A' ? this.currentQuestion.optionA.emoji : choice === 'B' ? this.currentQuestion.optionB.emoji : '❓'

      Environment.updateJumbotron(
        `🧠 DUO DILEMMA: ${sec}s\n[LEFT] ${this.currentQuestion.optionA.emoji} VS [RIGHT] ${this.currentQuestion.optionB.emoji}\nYour pick: ${choiceEmoji}`,
        Color4.fromHexString('#ffe600')
      )

      if (this.timer <= 0) {
        this.phase = 'REVEAL'
        this.timer = 4.0
        AudioManager.playCelebration()

        const isDuoSynced = choice !== 'NONE'
        if (isDuoSynced) {
          Environment.updateJumbotron(
            `🎉 DUO VIBE SYNCHRONIZED! 🎉\n+200 PTS & +30 FRIENDSHIP STARS! ⭐`,
            Color4.fromHexString('#00ff88')
          )
        } else {
          Environment.updateJumbotron(
            `✨ NICE EFFORT! STAND ON A/B FOR SYNC BONUS! ✨`,
            Color4.fromHexString('#00f0ff')
          )
        }

        onComplete(isDuoSynced)
      }
    } else if (this.phase === 'REVEAL') {
      if (this.timer <= 0) {
        this.endQuestion()
      }
    }
  }

  public static endQuestion() {
    this.isGameActive = false
    this.phase = 'CLEARED'
    this.currentQuestion = null

    // Hide floor pads
    if (this.optionAEntity) {
      Transform.createOrReplace(this.optionAEntity, {
        position: Vector3.create(12.5, -10, 17),
        scale: Vector3.Zero()
      })
    }
    if (this.optionBEntity) {
      Transform.createOrReplace(this.optionBEntity, {
        position: Vector3.create(19.5, -10, 17),
        scale: Vector3.Zero()
      })
    }
  }

  public static getPlayerChoice(playerPos: Vector3): 'A' | 'B' | 'NONE' {
    if (playerPos.y < 0.5 || playerPos.z < 10 || playerPos.z > 24) return 'NONE'
    if (playerPos.x >= 9 && playerPos.x <= 15.5) return 'A'
    if (playerPos.x > 15.5 && playerPos.x <= 23) return 'B'
    return 'NONE'
  }
}

