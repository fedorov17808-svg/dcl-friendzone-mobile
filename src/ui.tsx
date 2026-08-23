import ReactEcs, { Button, Label, ReactEcsRenderer, UiEntity } from '@dcl/sdk/react-ecs'
import { Color4 } from '@dcl/sdk/math'
import { GameManager } from './gameState'
import { FriendOMeter } from './friendOMeter'
import { HotPotatoGame } from './hotPotatoGame'
import { AudioManager } from './audio'
import { Web3Manager } from './web3Manager'
import { WardrobeManager, CHARACTER_PRESETS } from './wardrobeManager'
import { HapticManager } from './haptics'


export function setupUi() {
  ReactEcsRenderer.setUiRenderer(uiComponent)
}

const uiComponent = () => (
  <UiEntity
    uiTransform={{
      width: '100%',
      height: '100%',
      flexDirection: 'column',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: { top: 10, bottom: 45, left: 12, right: 12 }
    }}
  >
    {/* 1. TOP HEADER & HUD */}
    <UiEntity
      uiTransform={{
        width: '96%',
        maxWidth: 720,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 8,
        borderRadius: 12
      }}
      uiBackground={{ color: Color4.create(0.08, 0.05, 0.18, 0.92) }}
    >
      {/* Upper Status Row: Score, Stars, Lives, Web3 Profile */}
      <UiEntity
        uiTransform={{
          width: '100%',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: { left: 6, right: 6 }
        }}
      >
        <UiEntity uiTransform={{ flexDirection: 'row', alignItems: 'center' }}>
          <Label
            value={`🏆 ${GameManager.score} PTS`}
            fontSize={15}
            color={Color4.fromHexString('#ffe600')}
            uiTransform={{ margin: { right: 10 } }}
          />
          <Label
            value={`⭐ ${GameManager.stars}`}
            fontSize={15}
            color={Color4.fromHexString('#00f0ff')}
            uiTransform={{ margin: { right: 10 } }}
          />
          <Label
            value={`❤️ ${'❤️'.repeat(GameManager.lives)}`}
            fontSize={15}
            color={Color4.fromHexString('#ff3366')}
          />
        </UiEntity>

        <UiEntity uiTransform={{ flexDirection: 'row', alignItems: 'center' }}>
          <Label
            value={`👥 ${GameManager.onlinePlayerCount} Live`}
            fontSize={13}
            color={Color4.fromHexString('#00ff88')}
            uiTransform={{ margin: { right: 8 } }}
          />
          <Button
            uiTransform={{
              width: 75,
              height: 28,
              margin: { right: 6 },
              borderRadius: 6
            }}
            value={AudioManager.isMusicPlaying ? '🎵 ON' : '🔇 OFF'}
            variant={AudioManager.isMusicPlaying ? 'primary' : 'secondary'}
            fontSize={11}
            onMouseDown={() => {
              HapticManager.tap()
              const isPlaying = AudioManager.toggleMusic()
              GameManager.showToast(isPlaying ? '🎵 DJ MUSIC: RESUMED' : '🔇 DJ MUSIC: MUTED')
            }}
          />
          <Button
            uiTransform={{
              width: 105,
              height: 28,
              borderRadius: 6
            }}
            value={Web3Manager.getShortAddress()}
            variant='secondary'
            fontSize={11}
            onMouseDown={() => {
              HapticManager.tap()
              GameManager.isProfileModalOpen = !GameManager.isProfileModalOpen
              GameManager.isHelpModalOpen = false
              GameManager.isLeaderboardOpen = false
              AudioManager.playClick()
            }}
          />
          <Button
            uiTransform={{
              width: 32,
              height: 28,
              margin: { left: 6 },
              borderRadius: 6
            }}
            value='❓'
            variant='secondary'
            fontSize={12}
            onMouseDown={() => {
              HapticManager.tap()
              GameManager.isHelpModalOpen = !GameManager.isHelpModalOpen
              GameManager.isLeaderboardOpen = false
              GameManager.isProfileModalOpen = false
              AudioManager.playClick()
            }}
          />
        </UiEntity>

      </UiEntity>

      {/* Main Banner / Synchronized Instruction Box */}
      <UiEntity
        uiTransform={{
          width: '100%',
          margin: { top: 6 },
          padding: 8,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8
        }}
        uiBackground={{
          color:
            GameManager.targetColor
              ? GameManager.targetColor.color
              : Color4.create(0.2, 0.1, 0.35, 0.95)
        }}
      >
        <Label
          value={GameManager.currentBannerText}
          fontSize={14}
          color={Color4.fromHexString('#ffffff')}
        />
      </UiEntity>
    </UiEntity>

    {/* 2. TOAST NOTIFICATION POPUP */}
    {GameManager.toastMessage && (
      <UiEntity
        uiTransform={{
          width: '90%',
          maxWidth: 500,
          margin: { top: 6 },
          padding: { top: 8, bottom: 8, left: 16, right: 16 },
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 10
        }}
        uiBackground={{ color: Color4.create(0.12, 0.08, 0.28, 0.95) }}
      >
        <Label
          value={GameManager.toastMessage}
          fontSize={14}
          color={Color4.fromHexString('#00ffcc')}
        />
      </UiEntity>
    )}

    {/* 3. CENTER POPUPS / MODALS */}
    {GameManager.isHelpModalOpen && renderHelpModal()}
    {GameManager.isLeaderboardOpen && renderLeaderboardModal()}
    {GameManager.isProfileModalOpen && renderProfileModal()}
    {WardrobeManager.isWardrobeOpen && renderWardrobeModal()}
    {GameManager.isGameOverModalOpen && renderGameOverModal()}


    {/* 4. BOTTOM MOBILE FLOATING ACTION DOCK */}
    <UiEntity
      uiTransform={{
        width: '96%',
        maxWidth: 420,
        flexDirection: 'column',
        alignItems: 'center',
        padding: { top: 8, bottom: 8, left: 6, right: 6 },
        borderRadius: 14,
        margin: { bottom: 15 }
      }}
      uiBackground={{ color: Color4.create(0.04, 0.02, 0.12, 0.96) }}
    >
      {/* Upper Row: Navigation, Style & Social */}
      <UiEntity
        uiTransform={{
          width: '100%',
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          margin: { bottom: 4 }
        }}
      >
        <Button
          uiTransform={{
            width: 82,
            height: 38,
            margin: { left: 3, right: 3 },
            borderRadius: 8
          }}
          value='⚡ Arena'
          variant='secondary'
          fontSize={12}
          onMouseDown={() => {
            HapticManager.tap()
            GameManager.teleportToArena()
          }}
        />
        <Button
          uiTransform={{
            width: 82,
            height: 38,
            margin: { left: 3, right: 3 },
            borderRadius: 8
          }}
          value='💖 Lounge'
          variant='secondary'
          fontSize={12}
          onMouseDown={() => {
            HapticManager.tap()
            GameManager.teleportToLounge()
          }}
        />
        <Button
          uiTransform={{
            width: 82,
            height: 38,
            margin: { left: 3, right: 3 },
            borderRadius: 8
          }}
          value='👗 Style'
          variant='secondary'
          fontSize={12}
          onMouseDown={() => {
            HapticManager.tap()
            WardrobeManager.isWardrobeOpen = !WardrobeManager.isWardrobeOpen
            GameManager.isHelpModalOpen = false
            GameManager.isLeaderboardOpen = false
            GameManager.isProfileModalOpen = false
            AudioManager.playClick()
          }}
        />
        <Button
          uiTransform={{
            width: 82,
            height: 38,
            margin: { left: 3, right: 3 },
            borderRadius: 8
          }}
          value='📸 Photo'
          variant='secondary'
          fontSize={12}
          onMouseDown={() => {
            HapticManager.tap()
            GameManager.snapPhoto()
          }}
        />
      </UiEntity>

      {/* Lower Row: Games & Interactions */}
      <UiEntity
        uiTransform={{
          width: '100%',
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <Button
          uiTransform={{
            width: 82,
            height: 38,
            margin: { left: 3, right: 3 },
            borderRadius: 8
          }}
          value='🧠 Quiz'
          variant='secondary'
          fontSize={12}
          onMouseDown={() => {
            HapticManager.tap()
            GameManager.startIcebreakerQuiz()
          }}
        />

        <Button
          uiTransform={{
            width: 82,
            height: 38,
            margin: { left: 3, right: 3 },
            borderRadius: 8
          }}
          value={FriendOMeter.isHoloBuddyActive ? '🤖 AI ON' : '🤖 AI OFF'}
          variant={FriendOMeter.isHoloBuddyActive ? 'primary' : 'secondary'}
          fontSize={12}
          onMouseDown={() => {
            HapticManager.tap()
            FriendOMeter.toggleHoloBuddy()
          }}
        />

        {HotPotatoGame.isGameActive ? (
          <Button
            uiTransform={{
              width: 82,
              height: 38,
              margin: { left: 3, right: 3 },
              borderRadius: 8
            }}
            value='🔥 Pass'
            variant='primary'
            fontSize={12}
            onMouseDown={() => {
              HapticManager.tap()
              const pos = GameManager.getPlayerPosition()
              HotPotatoGame.passPotato(pos)
            }}
          />
        ) : (
          <Button
            uiTransform={{
              width: 82,
              height: 38,
              margin: { left: 3, right: 3 },
              borderRadius: 8
            }}
            value='🔥 Potato'
            variant='secondary'
            fontSize={12}
            onMouseDown={() => {
              HapticManager.tap()
              HotPotatoGame.startGame()
            }}

          />
        )}

        <Button
          uiTransform={{
            width: 82,
            height: 38,
            margin: { left: 3, right: 3 },
            borderRadius: 8
          }}
          value='📊 Rank'
          variant='secondary'
          fontSize={12}
          onMouseDown={() => {
            HapticManager.tap()
            GameManager.isLeaderboardOpen = !GameManager.isLeaderboardOpen
            GameManager.isHelpModalOpen = false
            GameManager.isProfileModalOpen = false
            WardrobeManager.isWardrobeOpen = false
            AudioManager.playClick()
          }}
        />
      </UiEntity>
    </UiEntity>
  </UiEntity>
)



function renderHelpModal() {
  return (
    <UiEntity
      uiTransform={{
        width: 380,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 16,
        borderRadius: 14
      }}
      uiBackground={{ color: Color4.create(0.06, 0.04, 0.14, 0.96) }}
    >
      <Label
        value='🎮 FRIENDZONE PARTY ROYALE'
        fontSize={18}
        color={Color4.fromHexString('#ff007f')}
      />
      <Label
        value='1. COLOR PANIC (Synced): Watch the Jumbotron for target color. Run to the matching tile before the rest drop into the bounce pit!'
        fontSize={12}
        color={Color4.fromHexString('#ffffff')}
        uiTransform={{ margin: { top: 8 } }}
      />
      <Label
        value='2. FRIEND-O-METER: Step on Pad A while a friend steps on Pad B (or tap [🤖 AI Duo] when solo) to scan compatibility and win Stars!'
        fontSize={12}
        color={Color4.fromHexString('#00f0ff')}
        uiTransform={{ margin: { top: 6 } }}
      />
      <Label
        value='3. HOT POTATO: Tap [🥔 Tag Mini] and pass the glowing heart to nearby friends before time runs out!'
        fontSize={12}
        color={Color4.fromHexString('#ffe600')}
        uiTransform={{ margin: { top: 6 } }}
      />
      <Label
        value='4. ICEBREAKER QUIZ: Tap [🧠 Quiz] and run to Option A or B! Match with friends for Sync Bonus Stars!'
        fontSize={12}
        color={Color4.fromHexString('#00ff88')}
        uiTransform={{ margin: { top: 6 } }}
      />
      <Label
        value='5. WEB3 LOUNGE & PHOTOBOOTH: Snap selfie photos with [📸 Photo] and claim your official POAP Badge!'
        fontSize={12}
        color={Color4.fromHexString('#ff77a8')}
        uiTransform={{ margin: { top: 6 } }}
      />
      <Button
        uiTransform={{
          width: 120,
          height: 40,
          margin: { top: 12 },
          borderRadius: 8
        }}
        value='Close'
        variant='primary'
        fontSize={14}
        onMouseDown={() => {
          GameManager.isHelpModalOpen = false
          AudioManager.playClick()
        }}
      />
    </UiEntity>
  )
}

function renderLeaderboardModal() {
  return (
    <UiEntity
      uiTransform={{
        width: 380,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 16,
        borderRadius: 14
      }}
      uiBackground={{ color: Color4.create(0.06, 0.04, 0.14, 0.96) }}
    >
      <Label
        value='🏆 LIVE ARENA LEADERBOARD'
        fontSize={18}
        color={Color4.fromHexString('#ffe600')}
      />
      {GameManager.leaderboard.map((entry, index) => (
        <UiEntity
          key={index}
          uiTransform={{
            width: '100%',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: { top: 4, bottom: 4 },
            margin: { top: 4 }
          }}
        >
          <Label
            value={`#${index + 1} ${entry.name} ${entry.isLocal ? ' (YOU)' : ''}`}
            fontSize={13}
            color={entry.isLocal ? Color4.fromHexString('#00ff88') : Color4.fromHexString('#ffffff')}
          />
          <Label
            value={`${entry.score} pts (${entry.badge})`}
            fontSize={13}
            color={Color4.fromHexString('#00ffcc')}
          />
        </UiEntity>
      ))}
      <Button
        uiTransform={{
          width: 120,
          height: 40,
          margin: { top: 12 },
          borderRadius: 8
        }}
        value='Close'
        variant='primary'
        fontSize={14}
        onMouseDown={() => {
          GameManager.isLeaderboardOpen = false
          AudioManager.playClick()
        }}
      />
    </UiEntity>
  )
}

function renderProfileModal() {
  return (
    <UiEntity
      uiTransform={{
        width: 380,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 16,
        borderRadius: 14
      }}
      uiBackground={{ color: Color4.create(0.06, 0.04, 0.14, 0.96) }}
    >
      <Label
        value='👤 WEB3 DCL PROFILE'
        fontSize={18}
        color={Color4.fromHexString('#00f0ff')}
      />
      <Label
        value={`Avatar: ${Web3Manager.profile.displayName}`}
        fontSize={14}
        color={Color4.fromHexString('#ffffff')}
        uiTransform={{ margin: { top: 8 } }}
      />
      <Label
        value={`Wallet: ${Web3Manager.getShortAddress()}`}
        fontSize={13}
        color={Color4.fromHexString('#a5b4fc')}
        uiTransform={{ margin: { top: 4 } }}
      />
      <Label
        value={`On-Chain Balance: 💰 ${Web3Manager.profile.onChainBalance}`}
        fontSize={12}
        color={Color4.fromHexString('#38bdf8')}
        uiTransform={{ margin: { top: 4 } }}
      />
      <Label
        value={`Signature Proof: ${Web3Manager.getShortSignature()}`}
        fontSize={12}
        color={Web3Manager.profile.signature ? Color4.fromHexString('#00ffcc') : Color4.fromHexString('#94a3b8')}
        uiTransform={{ margin: { top: 4 } }}
      />

      <Label
        value={`VIP Status: ${Web3Manager.profile.isVip ? '👑 VIP Verified (Access Granted)' : '⭐ Standard (Sign to Unlock)'}`}
        fontSize={13}
        color={Color4.fromHexString('#ffe600')}
        uiTransform={{ margin: { top: 4 } }}
      />
      <Label
        value={`Friendship Stars: ⭐ ${GameManager.stars}`}
        fontSize={14}
        color={Color4.fromHexString('#00ff88')}
        uiTransform={{ margin: { top: 4 } }}
      />
      {Web3Manager.profile.poapClaimed && (
        <Label
          value={`🏆 POAP ID: ${Web3Manager.profile.poapTokenId || 'FP-2026-7842'} (Verified ${Web3Manager.profile.poapTimestamp || 'Today'})`}
          fontSize={12}
          color={Color4.fromHexString('#ffe600')}
          uiTransform={{ margin: { top: 4 } }}
        />
      )}

      <UiEntity uiTransform={{ flexDirection: 'row', alignItems: 'center', margin: { top: 10 } }}>
        <Button
          uiTransform={{
            width: 140,
            height: 40,
            margin: { right: 6 },
            borderRadius: 8
          }}
          value={Web3Manager.isSigning ? '⏳ Signing...' : Web3Manager.profile.signature ? '✅ VIP Signed' : '✍️ Sign VIP Pass'}
          variant='primary'
          fontSize={12}
          onMouseDown={async () => {
            HapticManager.tap()
            await Web3Manager.signVipPass()
            GameManager.showToast('👑 VIP PASS SIGNED & VERIFIED!')
            AudioManager.playCelebration()
          }}
        />

        <Button
          uiTransform={{
            width: 140,
            height: 40,
            borderRadius: 8
          }}
          value={Web3Manager.profile.poapClaimed ? '✅ POAP Claimed' : '🎁 Claim POAP'}
          variant={Web3Manager.profile.poapClaimed ? 'secondary' : 'primary'}
          fontSize={12}
          onMouseDown={() => {
            HapticManager.tap()
            const tokenId = Web3Manager.claimPoapBadge()
            GameManager.showToast(`🏆 POAP ${tokenId} CERTIFICATE CLAIMED! ⭐`)
            AudioManager.playCelebration()
          }}
        />
      </UiEntity>


      <Button
        uiTransform={{
          width: 120,
          height: 38,
          margin: { top: 12 },
          borderRadius: 8
        }}
        value='Close'
        variant='secondary'
        fontSize={14}
        onMouseDown={() => {
          GameManager.isProfileModalOpen = false
          AudioManager.playClick()
        }}
      />
    </UiEntity>

  )
}

function renderWardrobeModal() {
  return (
    <UiEntity
      uiTransform={{
        width: 420,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 16,
        borderRadius: 14
      }}
      uiBackground={{ color: Color4.create(0.06, 0.04, 0.16, 0.97) }}
    >
      <Label
        value='👗 AVATAR & CHARACTER SELECTOR'
        fontSize={18}
        color={Color4.fromHexString('#ff00cc')}
      />
      <Label
        value='Choose your character style and companion model:'
        fontSize={12}
        color={Color4.fromHexString('#a5b4fc')}
        uiTransform={{ margin: { top: 4, bottom: 8 } }}
      />

      {/* Preset List */}
      {CHARACTER_PRESETS.map((preset) => {
        const isSelected = WardrobeManager.selectedPreset.id === preset.id
        const isCompanion = WardrobeManager.companionPreset.id === preset.id

        return (
          <UiEntity
            key={preset.id}
            uiTransform={{
              width: '100%',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 6,
              margin: { top: 3, bottom: 3 },
              borderRadius: 8
            }}
            uiBackground={{
              color: isSelected
                ? Color4.create(0.2, 0.1, 0.4, 0.9)
                : Color4.create(0.1, 0.08, 0.22, 0.8)
            }}
          >
            <UiEntity uiTransform={{ flexDirection: 'column' }}>
              <Label
                value={`${preset.avatarEmoji} ${preset.name} (${preset.gender.toUpperCase()})`}
                fontSize={13}
                color={isSelected ? Color4.fromHexString('#00ffcc') : Color4.fromHexString('#ffffff')}
              />
              <Label
                value={preset.title}
                fontSize={10}
                color={Color4.fromHexString('#94a3b8')}
              />
            </UiEntity>

            <UiEntity uiTransform={{ flexDirection: 'row', alignItems: 'center' }}>
              <Button
                uiTransform={{
                  width: 80,
                  height: 32,
                  margin: { right: 4 },
                  borderRadius: 6
                }}
                value={isSelected ? '✅ Active' : 'Select'}
                variant={isSelected ? 'primary' : 'secondary'}
                fontSize={11}
                onMouseDown={() => {
                  WardrobeManager.selectCharacter(preset.id)
                  GameManager.showToast(`✨ Character set: ${preset.name}!`)
                }}
              />
              <Button
                uiTransform={{
                  width: 88,
                  height: 32,
                  borderRadius: 6
                }}
                value={isCompanion ? '🤖 Duo ✅' : 'Set AI Duo'}
                variant={isCompanion ? 'primary' : 'secondary'}
                fontSize={10}
                onMouseDown={() => {
                  WardrobeManager.selectCompanion(preset.id)
                  FriendOMeter.refreshHoloBuddy()
                  GameManager.showToast(`🤖 AI Duo model: ${preset.name}!`)
                }}
              />
            </UiEntity>
          </UiEntity>
        )
      })}

      <Button
        uiTransform={{
          width: 120,
          height: 38,
          margin: { top: 12 },
          borderRadius: 8
        }}
        value='Close'
        variant='primary'
        fontSize={14}
        onMouseDown={() => {
          WardrobeManager.isWardrobeOpen = false
          AudioManager.playClick()
        }}
      />
    </UiEntity>
  )
}

function renderGameOverModal() {
  return (
    <UiEntity
      uiTransform={{
        width: 380,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 18,
        borderRadius: 16
      }}
      uiBackground={{ color: Color4.create(0.12, 0.02, 0.06, 0.98) }}
    >
      <Label
        value='💀 GAME OVER 💀'
        fontSize={22}
        color={Color4.fromHexString('#ff0055')}
      />
      <Label
        value='All lives depleted in the Arena!'
        fontSize={13}
        color={Color4.fromHexString('#fca5a5')}
        uiTransform={{ margin: { top: 4, bottom: 10 } }}
      />

      <UiEntity
        uiTransform={{
          width: '100%',
          flexDirection: 'column',
          alignItems: 'center',
          padding: 10,
          borderRadius: 10,
          margin: { bottom: 12 }
        }}
        uiBackground={{ color: Color4.create(0.2, 0.05, 0.1, 0.8) }}
      >
        <Label
          value={`Final Score: 🏆 ${GameManager.score} PTS`}
          fontSize={15}
          color={Color4.fromHexString('#ffe600')}
          uiTransform={{ margin: { top: 2 } }}
        />
        <Label
          value={`Best Streak: 🔥 ${GameManager.maxStreak}x`}
          fontSize={14}
          color={Color4.fromHexString('#00ffcc')}
          uiTransform={{ margin: { top: 4 } }}
        />
        <Label
          value={`Total Stars: ⭐ ${GameManager.stars}`}
          fontSize={14}
          color={Color4.fromHexString('#00ff88')}
          uiTransform={{ margin: { top: 4 } }}
        />
      </UiEntity>

      <Button
        uiTransform={{
          width: 220,
          height: 46,
          borderRadius: 10
        }}
        value='🔄 Play Again (Respawn 3 ❤️)'
        variant='primary'
        fontSize={13}
        onMouseDown={() => {
          GameManager.respawnAndPlayAgain()
        }}
      />
    </UiEntity>
  )
}


