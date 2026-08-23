import { engine, AudioSource, Entity, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'

export class AudioManager {
  private static soundEntity: Entity | null = null
  private static bgMusicEntity: Entity | null = null
  public static isMusicPlaying: boolean = true

  public static init() {
    if (!AudioManager.soundEntity) {
      AudioManager.soundEntity = engine.addEntity()
      Transform.create(AudioManager.soundEntity, {
        position: Vector3.create(16, 5, 16)
      })
    }

    if (!AudioManager.bgMusicEntity) {
      AudioManager.bgMusicEntity = engine.addEntity()
      Transform.create(AudioManager.bgMusicEntity, {
        position: Vector3.create(16, 4, 29) // Centered on DJ Stage
      })
      AudioManager.startBackgroundMusic()
    }
  }

  public static startBackgroundMusic() {
    if (!AudioManager.bgMusicEntity) return
    try {
      AudioSource.createOrReplace(AudioManager.bgMusicEntity, {
        audioClipUrl: 'assets/sounds/bg_music.mp3',
        playing: AudioManager.isMusicPlaying,
        loop: true,
        volume: 0.55
      })
    } catch (e) {
      console.log('Background music init notice: ', e)
    }
  }

  public static toggleMusic(): boolean {
    AudioManager.isMusicPlaying = !AudioManager.isMusicPlaying
    if (AudioManager.bgMusicEntity) {
      const audioSource = AudioSource.getMutableOrNull(AudioManager.bgMusicEntity)
      if (audioSource) {
        audioSource.playing = AudioManager.isMusicPlaying
      } else {
        AudioManager.startBackgroundMusic()
      }
    }
    return AudioManager.isMusicPlaying
  }

  public static playCountdown() {
    AudioManager.play('assets/sounds/beep.mp3', 0.8)
  }

  public static playRoundStart() {
    AudioManager.play('assets/sounds/whistle.mp3', 0.9)
  }

  public static playSuccess() {
    AudioManager.play('assets/sounds/win.mp3', 1.0)
  }

  public static playDrop() {
    AudioManager.play('assets/sounds/fall.mp3', 0.7)
  }

  public static playCelebration() {
    AudioManager.play('assets/sounds/victory.mp3', 1.0)
  }

  public static playHeartBeat() {
    AudioManager.play('assets/sounds/heart.mp3', 0.9)
  }

  public static playShutter() {
    AudioManager.play('assets/sounds/camera.mp3', 0.9)
  }

  public static playQuiz() {
    AudioManager.play('assets/sounds/bell.mp3', 0.8)
  }

  public static playClick() {
    AudioManager.play('assets/sounds/click.mp3', 0.5)
  }

  private static play(url: string, volume: number = 1.0) {
    if (!AudioManager.soundEntity) {
      AudioManager.init()
    }
    try {
      if (AudioManager.soundEntity) {
        AudioSource.createOrReplace(AudioManager.soundEntity, {
          audioClipUrl: url,
          playing: true,
          loop: false,
          volume: volume
        })
      }
    } catch (e) {
      console.log('Audio playback notice: ', e)
    }
  }
}

