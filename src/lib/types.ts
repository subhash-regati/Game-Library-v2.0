export type GameStatus = '' | 'played' | 'playing' | 'backlog' | 'wishlist' | 'dropped'
export type Trophy = null | 'bronze' | 'silver' | 'gold'

export interface Game {
  id: string
  title: string
  coverUrl: string | null
  description: string | null
  releaseYear: number | null
  developer: string | null
  publisher: string | null
  genres: string
  platforms: string
  status: GameStatus
  rating: number | null
  review: string | null
  hoursPlayed: number | null
  favorite: boolean
  trophy: Trophy
  backedUp: boolean
  rawgId: number | null
  createdAt: string
  updatedAt: string
}

export interface GameList {
  id: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
  _count?: { items: number }
}

export interface GameListWithItems extends GameList {
  items: Array<{
    id: string
    order: number
    game: Game
  }>
}

export interface SearchHit {
  id?: string
  rawgId?: number
  name: string
  background_image: string | null
  released: string | null
  rating?: number
  genres?: string[]
  platforms?: string[]
  _local: boolean
}

export interface Stats {
  total: number
  totalHours: number
  averageRating: number
  favorites: number
  byStatus: Record<string, number>
  byGenre: Array<[string, number]>
  byYear: Array<[string, number]>
  byPlatform: Array<[string, number]>
  byRating: Record<string, number>
}

export const STATUS_META: Record<GameStatus, { label: string; color: string; badge: string }> = {
  '': { label: 'Untracked', color: 'text-muted-foreground', badge: 'bg-muted text-muted-foreground' },
  played: { label: 'Played', color: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' },
  playing: { label: 'Playing', color: 'text-sky-600', badge: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300' },
  backlog: { label: 'Backlog', color: 'text-amber-600', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' },
  wishlist: { label: 'Wishlist', color: 'text-fuchsia-600', badge: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300' },
  dropped: { label: 'Dropped', color: 'text-rose-600', badge: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' },
}

// Trophy metadata — cycle order is bronze → silver → gold → none
export const TROPHY_CYCLE: Trophy[] = ['bronze', 'silver', 'gold', null]

export const TROPHY_META: Record<NonNullable<Trophy>, { label: string; color: string; fill: string; title: string }> = {
  bronze: { label: 'Bronze', color: '#cd7f32', fill: '#cd7f32', title: 'Bronze trophy' },
  silver: { label: 'Silver', color: '#a1a1aa', fill: '#c0c0c0', title: 'Silver trophy' },
  gold:   { label: 'Gold',   color: '#d4a017', fill: '#ffd700', title: 'Gold trophy' },
}
