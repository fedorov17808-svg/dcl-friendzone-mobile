import { Color4 } from '@dcl/sdk/math'

export enum GameMode {
  LOBBY = 'LOBBY',
  COUNTDOWN = 'COUNTDOWN',
  COLOR_PANIC = 'COLOR_PANIC',
  HOT_POTATO = 'HOT_POTATO',
  ICEBREAKER = 'ICEBREAKER',
  ROUND_CLEAR = 'ROUND_CLEAR',
  VICTORY = 'VICTORY'
}

export type TileColorInfo = {
  id: string
  name: string
  emoji: string
  color: Color4
  hex: string
}

export const TILE_COLORS: TileColorInfo[] = [
  { id: 'pink', name: 'NEON PINK', emoji: '💖', color: Color4.create(1.0, 0.2, 0.6, 1.0), hex: '#ff3399' },
  { id: 'cyan', name: 'CYAN BLUE', emoji: '💎', color: Color4.create(0.1, 0.8, 1.0, 1.0), hex: '#1ae5ff' },
  { id: 'yellow', name: 'SUN YELLOW', emoji: '⚡', color: Color4.create(1.0, 0.9, 0.1, 1.0), hex: '#ffe61a' },
  { id: 'green', name: 'LIME GREEN', emoji: '🍀', color: Color4.create(0.2, 1.0, 0.4, 1.0), hex: '#33ff66' },
  { id: 'purple', name: 'VIOLET', emoji: '🔮', color: Color4.create(0.7, 0.2, 1.0, 1.0), hex: '#b333ff' },
  { id: 'orange', name: 'SUNSET ORANGE', emoji: '🔥', color: Color4.create(1.0, 0.5, 0.1, 1.0), hex: '#ff801a' }
]

export type IcebreakerQuestion = {
  question: string
  optionA: { label: string; emoji: string; color: Color4; hex: string }
  optionB: { label: string; emoji: string; color: Color4; hex: string }
}

export const ICEBREAKER_QUESTIONS: IcebreakerQuestion[] = [
  {
    question: 'Where would you travel for the ultimate friend trip?',
    optionA: { label: 'Neon Cyber Metaverse', emoji: '🚀', color: Color4.create(0.2, 0.7, 1.0, 1.0), hex: '#33b3ff' },
    optionB: { label: 'Tropical Beach Party', emoji: '🌴', color: Color4.create(1.0, 0.6, 0.2, 1.0), hex: '#ff9933' }
  },
  {
    question: 'What defines the best gaming duo?',
    optionA: { label: 'Pure Chaos & Fun', emoji: '🤪', color: Color4.create(1.0, 0.2, 0.6, 1.0), hex: '#ff3399' },
    optionB: { label: 'Tryhard 100% Winrate', emoji: '🏆', color: Color4.create(0.3, 1.0, 0.4, 1.0), hex: '#4df566' }
  },
  {
    question: 'Pick your superpower for today:',
    optionA: { label: 'Instant Teleportation', emoji: '⚡', color: Color4.create(0.7, 0.3, 1.0, 1.0), hex: '#b34dff' },
    optionB: { label: 'Unlimited Pizza & Vibes', emoji: '🍕', color: Color4.create(1.0, 0.8, 0.1, 1.0), hex: '#ffcc1a' }
  },
  {
    question: 'Friday night friend hangout vibe:',
    optionA: { label: 'Cyber Rave & Dancing', emoji: '🪩', color: Color4.create(1.0, 0.1, 0.7, 1.0), hex: '#ff1ae0' },
    optionB: { label: 'Cozy Chill & Mini-games', emoji: '☕', color: Color4.create(0.2, 0.9, 0.7, 1.0), hex: '#33e6b3' }
  },
  {
    question: 'Which platform do you play on most?',
    optionA: { label: 'Mobile Smartphone', emoji: '📱', color: Color4.create(0.1, 0.8, 1.0, 1.0), hex: '#1ae5ff' },
    optionB: { label: 'PC / VR Headset', emoji: '🖥️', color: Color4.create(0.8, 0.3, 1.0, 1.0), hex: '#cc4dff' }
  },
  {
    question: 'Favorite Metaverse role:',
    optionA: { label: 'DJ / Party Legend', emoji: '🎧', color: Color4.create(1.0, 0.5, 0.1, 1.0), hex: '#ff801a' },
    optionB: { label: 'Explorer / Architect', emoji: '🏰', color: Color4.create(0.2, 1.0, 0.4, 1.0), hex: '#33ff66' }
  },
  {
    question: 'In a battle royale, are you:',
    optionA: { label: 'Aggressive Rusher', emoji: '💥', color: Color4.create(1.0, 0.2, 0.3, 1.0), hex: '#ff334d' },
    optionB: { label: 'Tactical Supporter', emoji: '🛡️', color: Color4.create(0.3, 0.7, 1.0, 1.0), hex: '#4d94ff' }
  },
  {
    question: 'Pick your dream avatar accessory:',
    optionA: { label: 'Glowing Neon Wings', emoji: '🪽', color: Color4.create(0.9, 0.9, 0.2, 1.0), hex: '#e6e633' },
    optionB: { label: 'Cyber Jetpack', emoji: '🚀', color: Color4.create(0.4, 0.3, 1.0, 1.0), hex: '#664dff' }
  },
  {
    question: 'What makes a friendship unbreakable?',
    optionA: { label: 'Laughing at same memes', emoji: '😂', color: Color4.create(1.0, 0.7, 0.1, 1.0), hex: '#ffb31a' },
    optionB: { label: 'Always having your back', emoji: '🤝', color: Color4.create(0.2, 1.0, 0.6, 1.0), hex: '#33ff99' }
  },
  {
    question: 'Web3 or Web2?',
    optionA: { label: 'Web3 On-chain Ownership', emoji: '⛓️', color: Color4.create(0.6, 0.2, 1.0, 1.0), hex: '#9933ff' },
    optionB: { label: 'Smooth Instant Gaming', emoji: '🎮', color: Color4.create(0.1, 0.9, 1.0, 1.0), hex: '#1ae6ff' }
  },
  {
    question: 'If you win the championship prize:',
    optionA: { label: 'Share 50/50 with Duo', emoji: '🎁', color: Color4.create(1.0, 0.3, 0.6, 1.0), hex: '#ff4d99' },
    optionB: { label: 'Throw massive arena party', emoji: '🎉', color: Color4.create(1.0, 0.8, 0.1, 1.0), hex: '#ffcc1a' }
  },
  {
    question: 'Best way to break the ice:',
    optionA: { label: 'Crazy Dance Emote', emoji: '💃', color: Color4.create(1.0, 0.1, 0.5, 1.0), hex: '#ff1a80' },
    optionB: { label: 'Jump in the Bounce Pit', emoji: '🤸', color: Color4.create(0.2, 0.8, 1.0, 1.0), hex: '#33ccff' }
  }
]


export type FriendCompatibilityResult = {
  score: number
  title: string
  badge: string
  description: string
}
