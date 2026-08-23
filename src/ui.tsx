import ReactEcs, { Button, Label, ReactEcsRenderer, UiEntity } from '@dcl/sdk/react-ecs'
import { Color4 } from '@dcl/sdk/math'
import { GameManager } from './gameState'
import { FriendOMeter } from './friendOMeter'
import { HotPotatoGame } from './hotPotatoGame'
import { AudioManager } from './audio'
import { Web3Manager } from './web3Manager'
import { WardrobeManager, CHARACTER_PRESETS } from './wardrobeManager'
import { ShopManager } from './shopManager'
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
        maxWidth: 820,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 12,
        borderRadius: 14
      }}
      uiBackground={{ color: Color4.create(0.08, 0.05, 0.18, 0.94) }}
    >
      {/* Upper Status Row: Score, Stars, Lives, Web3 Profile, Shop */}
      <UiEntity
        uiTransform={{
          width: '100%',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: { left: 8, right: 8 }
        }}
      >
        <UiEntity uiTransform={{ flexDirection: 'row', alignItems: 'center' }}>
          <Label
            value={`🏆 ${GameManager.score} PTS`}
            fontSize={18}
            color={Color4.fromHexString('#ffe600')}
            uiTransform={{ margin: { right: 12 } }}
          />
          <Label
            value={`⭐ ${GameManager.stars}`}
            fontSize={18}
            color={Color4.fromHexString('#00f0ff')}
            uiTransform={{ margin: { right: 12 } }}
          />
          <Label
            value={`❤️ ${'❤️'.repeat(GameManager.lives)}`}
            fontSize={18}
            color={Color4.fromHexString('#ff3366')}
          />
        </UiEntity>

        <UiEntity uiTransform={{ flexDirection: 'row', alignItems: 'center' }}>
          <Label
            value={`👥 ${GameManager.onlinePlayerCount} Live`}
            fontSize={15}
            color={Color4.fromHexString('#00ff88')}
            uiTransform={{ margin: { right: 8 } }}
          />
          <Button
            uiTransform={{
              width: 82,
              height: 34,
              margin: { right: 6 },
              borderRadius: 8
            }}
            value={AudioManager.isMusicPlaying ? '🎵 ON' : '🔇 OFF'}
            variant={AudioManager.isMusicPlaying ? 'primary' : 'secondary'}
            fontSize={13}
            onMouseDown={() => {
              HapticManager.tap()
              const isPlaying = AudioManager.toggleMusic()
              GameManager.showToast(isPlaying ? '🎵 DJ MUSIC: RESUMED' : '🔇 DJ MUSIC: MUTED')
            }}
          />
          <Button
            uiTransform={{
              width: 82,
              height: 34,
              margin: { right: 6 },
              borderRadius: 8
            }}
            value='🛍️ Shop'
            variant='primary'
            fontSize={13}
            onMouseDown={() => {
              HapticManager.tap()
              ShopManager.isShopOpen = !ShopManager.isShopOpen
              GameManager.isHelpModalOpen = false
              GameManager.isLeaderboardOpen = false
              GameManager.isProfileModalOpen = false
              WardrobeManager.isWardrobeOpen = false
              AudioManager.playClick()
            }}
          />
          <Button
            uiTransform={{
              width: 110,
              height: 34,
              borderRadius: 8
            }}
            value={Web3Manager.getShortAddress()}
            variant='secondary'
            fontSize={12}
            onMouseDown={() => {
              HapticManager.tap()
              GameManager.isProfileModalOpen = !GameManager.isProfileModalOpen
              GameManager.isHelpModalOpen = false
              GameManager.isLeaderboardOpen = false
              ShopManager.isShopOpen = false
              AudioManager.playClick()
            }}
          />
          <Button
            uiTransform={{
              width: 36,
              height: 34,
              margin: { left: 6 },
              borderRadius: 8
            }}
            value='❓'
            variant='secondary'
            fontSize={15}
            onMouseDown={() => {
              HapticManager.tap()
              GameManager.isHelpModalOpen = !GameManager.isHelpModalOpen
              GameManager.isLeaderboardOpen = false
              GameManager.isProfileModalOpen = false
              ShopManager.isShopOpen = false
              AudioManager.playClick()
            }}
          />
        </UiEntity>

      </UiEntity>

      {/* Active Buffs Row */}
      {(ShopManager.speedBoostTimer > 0 || ShopManager.hasRainbowTrail || ShopManager.hasNeonCrown) && (
        <UiEntity
          uiTransform={{
            width: '100%',
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            margin: { top: 6 },
            padding: { top: 4, bottom: 4 }
          }}
        >
          {ShopManager.speedBoostTimer > 0 && (
            <Label
              value={`⚡ SPEED BOOST (${Math.ceil(ShopManager.speedBoostTimer)}s)`}
              fontSize={13}
              color={Color4.fromHexString('#ffe600')}
              uiTransform={{ margin: { right: 12 } }}
            />
          )}
          {ShopManager.hasRainbowTrail && (
            <Label
              value='🌈 RAINBOW TRAIL'
              fontSize={13}
              color={Color4.fromHexString('#00ffcc')}
              uiTransform={{ margin: { right: 12 } }}
            />
          )}
          {ShopManager.hasNeonCrown && (
            <Label
              value='👑 HOLO CROWN'
              fontSize={13}
              color={Color4.fromHexString('#ff00cc')}
            />
          )}
        </UiEntity>
      )}

      {/* Main Banner / Synchronized Instruction Box */}
      <UiEntity
        uiTransform={{
          width: '100%',
          margin: { top: 8 },
          padding: 12,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 10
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
          fontSize={17}
          color={Color4.fromHexString('#ffffff')}
        />
      </UiEntity>
    </UiEntity>

    {/* 2. TOAST NOTIFICATION POPUP */}
    {GameManager.toastMessage && (
      <UiEntity
        uiTransform={{
          width: '90%',
          maxWidth: 540,
          margin: { top: 8 },
          padding: { top: 12, bottom: 12, left: 20, right: 20 },
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 12
        }}
        uiBackground={{ color: Color4.create(0.12, 0.08, 0.28, 0.96) }}
      >
        <Label
          value={GameManager.toastMessage}
          fontSize={16}
          color={Color4.fromHexString('#00ffcc')}
        />
      </UiEntity>
    )}

    {/* Out-of-Bounds Emergency Return Button */}
    {(() => {
      const p = GameManager.getPlayerPosition()
      const isOOB = p.x < 1.0 || p.x > 31.0 || p.z < 1.0 || p.z > 31.0 || p.y < -0.2
      if (!isOOB) return null
      return (
        <UiEntity
          uiTransform={{
            width: 340,
            height: 50,
            margin: { top: 10 },
            borderRadius: 12
          }}
        >
          <Button
            uiTransform={{ width: '100%', height: '100%', borderRadius: 12 }}
            value='🚀 RETURN TO SCENE (0,0)'
            variant='primary'
            fontSize={15}
            onMouseDown={() => {
              GameManager.teleportToLounge()
            }}
          />
        </UiEntity>
      )
    })()}

    {/* 3. CENTER POPUPS / MODALS */}
    {GameManager.isHelpModalOpen && renderHelpModal()}
    {GameManager.isLeaderboardOpen && renderLeaderboardModal()}
    {GameManager.isProfileModalOpen && renderProfileModal()}
    {WardrobeManager.isWardrobeOpen && renderWardrobeModal()}
    {ShopManager.isShopOpen && renderShopModal()}
    {GameManager.isGameOverModalOpen && renderGameOverModal()}


    {/* 4. BOTTOM MOBILE FLOATING ACTION DOCK */}
    <UiEntity
      uiTransform={{
        width: '96%',
        maxWidth: 520,
        flexDirection: 'column',
        alignItems: 'center',
        padding: { top: 10, bottom: 10, left: 8, right: 8 },
        borderRadius: 16,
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
          margin: { bottom: 6 }
        }}
      >
        <Button
          uiTransform={{
            width: 115,
            height: 46,
            margin: { left: 4, right: 4 },
            borderRadius: 10
          }}
          value='⚡ Arena'
          variant='secondary'
          fontSize={15}
          onMouseDown={() => {
            HapticManager.tap()
            GameManager.teleportToArena()
          }}
        />
        <Button
          uiTransform={{
            width: 115,
            height: 46,
            margin: { left: 4, right: 4 },
            borderRadius: 10
          }}
          value='💖 Lounge'
          variant='secondary'
          fontSize={15}
          onMouseDown={() => {
            HapticManager.tap()
            GameManager.teleportToLounge()
          }}
        />
        <Button
          uiTransform={{
            width: 115,
            height: 46,
            margin: { left: 4, right: 4 },
            borderRadius: 10
          }}
          value='👗 Style'
          variant='secondary'
          fontSize={15}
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
            width: 115,
            height: 46,
            margin: { left: 4, right: 4 },
            borderRadius: 10
          }}
          value='📸 Photo'
          variant='secondary'
          fontSize={15}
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
            width: 115,
            height: 46,
            margin: { left: 4, right: 4 },
            borderRadius: 10
          }}
          value='🧠 Quiz'
          variant='secondary'
          fontSize={15}
          onMouseDown={() => {
            HapticManager.tap()
            GameManager.startIcebreakerQuiz()
          }}
        />

        <Button
          uiTransform={{
            width: 115,
            height: 46,
            margin: { left: 4, right: 4 },
            borderRadius: 10
          }}
          value={FriendOMeter.isHoloBuddyActive ? '🤖 AI ON' : '🤖 AI OFF'}
          variant={FriendOMeter.isHoloBuddyActive ? 'primary' : 'secondary'}
          fontSize={15}
          onMouseDown={() => {
            HapticManager.tap()
            FriendOMeter.toggleHoloBuddy()
          }}
        />

        {HotPotatoGame.isGameActive ? (
          <Button
            uiTransform={{
              width: 115,
              height: 46,
              margin: { left: 4, right: 4 },
              borderRadius: 10
            }}
            value='🔥 Pass'
            variant='primary'
            fontSize={15}
            onMouseDown={() => {
              HapticManager.tap()
              const pos = GameManager.getPlayerPosition()
              HotPotatoGame.passPotato(pos)
            }}
          />
        ) : (
          <Button
            uiTransform={{
              width: 115,
              height: 46,
              margin: { left: 4, right: 4 },
              borderRadius: 10
            }}
            value='🔥 Potato'
            variant='secondary'
            fontSize={15}
            onMouseDown={() => {
              HapticManager.tap()
              HotPotatoGame.startGame()
            }}

          />
        )}

        <Button
          uiTransform={{
            width: 115,
            height: 46,
            margin: { left: 4, right: 4 },
            borderRadius: 10
          }}
          value='📊 Rank'
          variant='secondary'
          fontSize={15}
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
        width: 520,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 22,
        borderRadius: 18
      }}
      uiBackground={{ color: Color4.create(0.06, 0.04, 0.14, 0.98) }}
    >
      <Label
        value='🎮 FRIENDZONE PARTY ROYALE'
        fontSize={24}
        color={Color4.fromHexString('#ff007f')}
      />
      <Label
        value='1. COLOR PANIC (Synced): Watch the Jumbotron for target color. Run to the matching tile before the rest drop into the bounce pit!'
        fontSize={15}
        color={Color4.fromHexString('#ffffff')}
        uiTransform={{ margin: { top: 12 } }}
      />
      <Label
        value='2. FRIEND-O-METER: Step on Pad A while a friend steps on Pad B (or tap [🤖 AI ON] when solo) to scan compatibility and win Stars!'
        fontSize={15}
        color={Color4.fromHexString('#00f0ff')}
        uiTransform={{ margin: { top: 8 } }}
      />
      <Label
        value='3. HOT POTATO: Tap [🔥 Potato] and pass the glowing heart to nearby friends before time runs out!'
        fontSize={15}
        color={Color4.fromHexString('#ffe600')}
        uiTransform={{ margin: { top: 8 } }}
      />
      <Label
        value='4. ICEBREAKER QUIZ: Tap [🧠 Quiz] and run to Option A or B! Match with friends for Sync Bonus Stars!'
        fontSize={15}
        color={Color4.fromHexString('#00ff88')}
        uiTransform={{ margin: { top: 8 } }}
      />
      <Label
        value='5. WEB3 LOUNGE & PHOTOBOOTH: Snap selfie photos with [📸 Photo] and claim your official POAP Badge!'
        fontSize={15}
        color={Color4.fromHexString('#ff77a8')}
        uiTransform={{ margin: { top: 8 } }}
      />
      <Button
        uiTransform={{
          width: 150,
          height: 46,
          margin: { top: 16 },
          borderRadius: 10
        }}
        value='Close'
        variant='primary'
        fontSize={16}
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
        width: 500,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 20,
        borderRadius: 18
      }}
      uiBackground={{ color: Color4.create(0.06, 0.04, 0.14, 0.98) }}
    >
      <Label
        value='🏆 LIVE ARENA LEADERBOARD'
        fontSize={24}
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
            padding: { top: 6, bottom: 6 },
            margin: { top: 6 }
          }}
        >
          <Label
            value={`#${index + 1} ${entry.name} ${entry.isLocal ? ' (YOU)' : ''}`}
            fontSize={16}
            color={entry.isLocal ? Color4.fromHexString('#00ff88') : Color4.fromHexString('#ffffff')}
          />
          <Label
            value={`${entry.score} pts (${entry.badge})`}
            fontSize={16}
            color={Color4.fromHexString('#00ffcc')}
          />
        </UiEntity>
      ))}
      <Button
        uiTransform={{
          width: 150,
          height: 46,
          margin: { top: 16 },
          borderRadius: 10
        }}
        value='Close'
        variant='primary'
        fontSize={16}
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
        width: 520,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 22,
        borderRadius: 18
      }}
      uiBackground={{ color: Color4.create(0.06, 0.04, 0.14, 0.98) }}
    >
      <Label
        value='👑 WEB3 PLAYER PROFILE'
        fontSize={24}
        color={Color4.fromHexString('#ff00aa')}
      />
      <Label
        value={`Player: ${Web3Manager.profile.displayName}`}
        fontSize={17}
        color={Color4.fromHexString('#ffffff')}
        uiTransform={{ margin: { top: 10 } }}
      />
      <Label
        value={`Wallet: ${Web3Manager.getShortAddress()}`}
        fontSize={16}
        color={Color4.fromHexString('#00ffcc')}
        uiTransform={{ margin: { top: 6 } }}
      />
      <Label
        value={`On-Chain Balance: 💰 ${Web3Manager.profile.onChainBalance}`}
        fontSize={16}
        color={Color4.fromHexString('#ffe600')}
        uiTransform={{ margin: { top: 6 } }}
      />
      <Label
        value={`Friendship Stars: ⭐ ${GameManager.stars}`}
        fontSize={17}
        color={Color4.fromHexString('#00ff88')}
        uiTransform={{ margin: { top: 6 } }}
      />
      {Web3Manager.profile.poapClaimed && (
        <Label
          value={`🏆 POAP ID: ${Web3Manager.profile.poapTokenId || 'FP-2026-7842'} (Verified ${Web3Manager.profile.poapTimestamp || 'Today'})`}
          fontSize={15}
          color={Color4.fromHexString('#ffe600')}
          uiTransform={{ margin: { top: 6 } }}
        />
      )}

      <UiEntity uiTransform={{ flexDirection: 'row', alignItems: 'center', margin: { top: 14 } }}>
        <Button
          uiTransform={{
            width: 160,
            height: 46,
            margin: { right: 10 },
            borderRadius: 10
          }}
          value={Web3Manager.isSigning ? '⏳ Signing...' : Web3Manager.profile.signature ? '✅ VIP Signed' : '✍️ Sign VIP Pass'}
          variant='primary'
          fontSize={14}
          onMouseDown={async () => {
            HapticManager.tap()
            await Web3Manager.signVipPass()
            GameManager.showToast('👑 VIP PASS SIGNED & VERIFIED!')
            AudioManager.playCelebration()
          }}
        />

        <Button
          uiTransform={{
            width: 160,
            height: 46,
            borderRadius: 10
          }}
          value={Web3Manager.profile.poapClaimed ? '✅ POAP Claimed' : '🎁 Claim POAP'}
          variant={Web3Manager.profile.poapClaimed ? 'secondary' : 'primary'}
          fontSize={14}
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
          width: 150,
          height: 46,
          margin: { top: 16 },
          borderRadius: 10
        }}
        value='Close'
        variant='secondary'
        fontSize={16}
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
        width: 520,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 22,
        borderRadius: 18
      }}
      uiBackground={{ color: Color4.create(0.06, 0.04, 0.16, 0.98) }}
    >
      <Label
        value='👗 AVATAR & CHARACTER SELECTOR'
        fontSize={24}
        color={Color4.fromHexString('#ff00cc')}
      />
      <Label
        value='Choose your character style and companion model:'
        fontSize={15}
        color={Color4.fromHexString('#a5b4fc')}
        uiTransform={{ margin: { top: 6, bottom: 12 } }}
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
              padding: 10,
              margin: { top: 5, bottom: 5 },
              borderRadius: 10
            }}
            uiBackground={{
              color: isSelected
                ? Color4.create(0.25, 0.12, 0.45, 0.95)
                : Color4.create(0.1, 0.08, 0.22, 0.85)
            }}
          >
            <UiEntity uiTransform={{ flexDirection: 'column', maxWidth: 280 }}>
              <Label
                value={`${preset.avatarEmoji} ${preset.name} (${preset.gender.toUpperCase()})`}
                fontSize={16}
                color={isSelected ? Color4.fromHexString('#00ffcc') : Color4.fromHexString('#ffffff')}
              />
              <Label
                value={`${preset.title}`}
                fontSize={13}
                color={Color4.fromHexString('#94a3b8')}
              />
              <Label
                value={`⭐ Perk: ${preset.perk}`}
                fontSize={12}
                color={isSelected ? Color4.fromHexString('#ffe600') : Color4.fromHexString('#38bdf8')}
              />
            </UiEntity>

            <UiEntity uiTransform={{ flexDirection: 'row', alignItems: 'center' }}>
              <Button
                uiTransform={{
                  width: 95,
                  height: 38,
                  margin: { right: 6 },
                  borderRadius: 8
                }}
                value={isSelected ? '✅ Active' : 'Select'}
                variant={isSelected ? 'primary' : 'secondary'}
                fontSize={13}
                onMouseDown={() => {
                  WardrobeManager.selectCharacter(preset.id)
                  GameManager.showToast(`✨ Hero: ${preset.name}! Perk: ${preset.perk}`)
                }}
              />
              <Button
                uiTransform={{
                  width: 105,
                  height: 38,
                  borderRadius: 8
                }}
                value={isCompanion ? '🤖 Duo ✅' : 'Set AI Duo'}
                variant={isCompanion ? 'primary' : 'secondary'}
                fontSize={12}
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
          width: 150,
          height: 46,
          margin: { top: 16 },
          borderRadius: 10
        }}
        value='Close'
        variant='primary'
        fontSize={16}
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
        width: 480,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 22,
        borderRadius: 18
      }}
      uiBackground={{ color: Color4.create(0.12, 0.02, 0.06, 0.98) }}
    >
      <Label
        value='💀 GAME OVER 💀'
        fontSize={26}
        color={Color4.fromHexString('#ff0055')}
      />
      <Label
        value='All lives depleted in the Arena!'
        fontSize={15}
        color={Color4.fromHexString('#fca5a5')}
        uiTransform={{ margin: { top: 6, bottom: 12 } }}
      />

      <UiEntity
        uiTransform={{
          width: '100%',
          flexDirection: 'column',
          alignItems: 'center',
          padding: 14,
          borderRadius: 12,
          margin: { bottom: 14 }
        }}
        uiBackground={{ color: Color4.create(0.2, 0.05, 0.1, 0.85) }}
      >
        <Label
          value={`Final Score: 🏆 ${GameManager.score} PTS`}
          fontSize={18}
          color={Color4.fromHexString('#ffe600')}
          uiTransform={{ margin: { top: 3 } }}
        />
        <Label
          value={`Best Streak: 🔥 ${GameManager.maxStreak}x`}
          fontSize={17}
          color={Color4.fromHexString('#00ffcc')}
          uiTransform={{ margin: { top: 6 } }}
        />
        <Label
          value={`Total Stars: ⭐ ${GameManager.stars}`}
          fontSize={17}
          color={Color4.fromHexString('#00ff88')}
          uiTransform={{ margin: { top: 6 } }}
        />
      </UiEntity>

      <Button
        uiTransform={{
          width: 250,
          height: 50,
          borderRadius: 12
        }}
        value='🔄 Play Again (Respawn 3 ❤️)'
        variant='primary'
        fontSize={15}
        onMouseDown={() => {
          GameManager.respawnAndPlayAgain()
        }}
      />
    </UiEntity>
  )
}

function renderShopModal() {
  return (
    <UiEntity
      uiTransform={{
        width: 520,
        flexDirection: 'column',
        alignItems: 'center',
        padding: 22,
        borderRadius: 18
      }}
      uiBackground={{ color: Color4.create(0.08, 0.04, 0.16, 0.98) }}
    >
      <Label
        value='🛍️ CYBER STAR SHOP 🛍️'
        fontSize={24}
        color={Color4.fromHexString('#00f0ff')}
      />
      <Label
        value={`Your Balance: ⭐ ${GameManager.stars} STARS`}
        fontSize={16}
        color={Color4.fromHexString('#ffe600')}
        uiTransform={{ margin: { top: 4, bottom: 12 } }}
      />

      {ShopManager.items.map(item => {
        const canAfford = GameManager.stars >= item.cost
        const isEquipped = (item.id === 'speed_boost' && ShopManager.speedBoostTimer > 0) ||
                           (item.id === 'rainbow_trail' && ShopManager.hasRainbowTrail) ||
                           (item.id === 'neon_crown' && ShopManager.hasNeonCrown)

        return (
          <UiEntity
            key={item.id}
            uiTransform={{
              width: '100%',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 10,
              margin: { bottom: 8 },
              borderRadius: 10
            }}
            uiBackground={{
              color: isEquipped
                ? Color4.create(0.12, 0.28, 0.22, 0.85)
                : Color4.create(0.14, 0.08, 0.26, 0.85)
            }}
          >
            <UiEntity uiTransform={{ flexDirection: 'column', maxWidth: 300 }}>
              <Label
                value={`${item.emoji} ${item.name} (${item.cost} ⭐)`}
                fontSize={15}
                color={isEquipped ? Color4.fromHexString('#00ffcc') : Color4.fromHexString('#ffffff')}
              />
              <Label
                value={item.description}
                fontSize={12}
                color={Color4.fromHexString('#94a3b8')}
              />
            </UiEntity>

            <Button
              uiTransform={{
                width: 125,
                height: 38,
                borderRadius: 8
              }}
              value={isEquipped ? '✅ Active' : canAfford ? `Buy (${item.cost} ⭐)` : '❌ Need ⭐'}
              variant={isEquipped ? 'primary' : canAfford ? 'primary' : 'secondary'}
              fontSize={12}
              onMouseDown={() => {
                if (item.id === 'extra_life') {
                  if (GameManager.lives < 5 && canAfford) {
                    ShopManager.buyItem(item.id, GameManager.stars, (newStars, msg) => {
                      GameManager.stars = newStars
                      GameManager.lives = Math.min(5, GameManager.lives + 1)
                      GameManager.showToast(msg)
                    })
                  } else if (GameManager.lives >= 5) {
                    GameManager.showToast('❤️ LIVES ALREADY AT MAXIMUM (5/5)!')
                  }
                } else {
                  ShopManager.buyItem(item.id, GameManager.stars, (newStars, msg) => {
                    GameManager.stars = newStars
                    GameManager.showToast(msg)
                  })
                }
              }}
            />
          </UiEntity>
        )
      })}

      <Button
        uiTransform={{
          width: 160,
          height: 44,
          margin: { top: 10 },
          borderRadius: 10
        }}
        value='Close'
        variant='secondary'
        fontSize={15}
        onMouseDown={() => {
          ShopManager.isShopOpen = false
          AudioManager.playClick()
        }}
      />
    </UiEntity>
  )
}



