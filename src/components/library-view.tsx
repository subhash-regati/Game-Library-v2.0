'use client'

import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { GameCard } from '@/components/game-card'
import { GameDetailModal } from '@/components/game-detail-modal'
import { Game, GameStatus, STATUS_META } from "@/lib/types"
import type { Trophy } from "@/lib/types"
import { Search, Loader2, Library as LibraryIcon, Heart, Filter, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LibraryViewProps {
  refreshKey: number
  onAddClick: () => void
}

type FilterStatus = 'all' | GameStatus | 'favorite' | 'completion'

export function LibraryView({ refreshKey, onAddClick }: LibraryViewProps) {
  const [games, setGames] = useState<Game[]>([])
  const [allGenres, setAllGenres] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterStatus>('all')
  const [genreFilter, setGenreFilter] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Game | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const load = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filter === 'favorite') params.set('favorite', '1')
    else if (filter === 'completion') params.set('trophy', 'gold')
    else if (filter !== 'all') params.set('status', filter)
    if (query.trim()) params.set('q', query.trim())
    if (genreFilter !== 'all') params.set('genre', genreFilter)
    const r = await fetch(`/api/games?${params}`)
    const d = await r.json()
    let gamesList: Game[] = d.games ?? []
    // When viewing 100% Completion, sort by release year (oldest first by default)
    if (filter === 'completion') {
      gamesList = gamesList.sort((a, b) => {
        const ya = a.releaseYear ?? 9999
        const yb = b.releaseYear ?? 9999
        return ya - yb
      })
    }
    setGames(gamesList)

    // Build a unique list of genres from ALL games (unfiltered) — only fetch once per refreshKey
    if (allGenres.length === 0) {
      try {
        const gr = await fetch('/api/games?')
        const gd = await gr.json()
        const genreSet = new Set<string>()
        for (const g of (gd.games ?? [])) {
          for (const genre of (g.genres ?? '').split(',').map((s: string) => s.trim()).filter(Boolean)) {
            genreSet.add(genre)
          }
        }
        setAllGenres(Array.from(genreSet).sort())
      } catch {}
    }

    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, query, genreFilter, refreshKey])

  // Reset genre list when refreshKey changes (new game added)
  useEffect(() => {
    setAllGenres([])
  }, [refreshKey])

  const openGame = (g: Game) => {
    setSelected(g)
    setModalOpen(true)
  }

  // Optimistic trophy update — cycle through bronze → silver → gold → null
  const handleTrophyChange = async (gameId: string, trophy: Trophy) => {
    // Optimistic UI update
    setGames((prev) => prev.map((g) => g.id === gameId ? { ...g, trophy } : g))
    try {
      const res = await fetch(`/api/games/${gameId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trophy }),
      })
      if (!res.ok) throw new Error('update failed')
      // Refresh silently in background to ensure sync (no loading spinner)
      load()
    } catch (e) {
      // Revert on failure
      setGames((prev) => prev.map((g) => {
        if (g.id !== gameId) return g
        const original = games.find((x) => x.id === gameId)
        return { ...g, trophy: original?.trophy ?? null }
      }))
    }
  }

  // Optimistic backup toggle
  const handleBackupToggle = async (gameId: string, backedUp: boolean) => {
    setGames((prev) => prev.map((g) => g.id === gameId ? { ...g, backedUp } : g))
    try {
      const res = await fetch(`/api/games/${gameId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ backedUp }),
      })
      if (!res.ok) throw new Error('update failed')
      load()
    } catch (e) {
      setGames((prev) => prev.map((g) => {
        if (g.id !== gameId) return g
        const original = games.find((x) => x.id === gameId)
        return { ...g, backedUp: original?.backedUp ?? false }
      }))
    }
  }

  const filters: Array<{ key: FilterStatus; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'playing', label: 'Playing' },
    { key: 'played', label: 'Played' },
    { key: 'completion', label: '100% Completion' },
    { key: 'backlog', label: 'Backlog' },
    { key: 'wishlist', label: 'Wishlist' },
    { key: 'dropped', label: 'Dropped' },
    { key: 'favorite', label: 'Favorites' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <LibraryIcon size={22} /> Your Library
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {games.length} {games.length === 1 ? 'game' : 'games'} tracked
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="pl-8 sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Status filter chips */}
      <div className="flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
              filter === f.key
                ? 'bg-foreground text-background border-transparent'
                : 'border-border bg-background hover:bg-muted',
            )}
          >
            {f.key === 'favorite' && <Heart size={11} className={cn(filter === 'favorite' && 'fill-current')} />}
            {f.key === 'completion' && (
              <Trophy
                size={11}
                className={cn(
                  filter === 'completion'
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-amber-500/70'
                )}
              />
            )}
            {f.label}
          </button>
        ))}
      </div>

      {/* Genre filter dropdown */}
      {allGenres.length > 0 && (
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Genre:</span>
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
          >
            <option value="all">All genres</option>
            {allGenres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          {genreFilter !== 'all' && (
            <button
              onClick={() => setGenreFilter('all')}
              className="text-xs text-muted-foreground hover:text-foreground underline"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : games.length === 0 ? (
        <div className="text-center py-16 border border-dashed rounded-lg">
          <p className="text-muted-foreground">No games here yet.</p>
          <Button variant="outline" onClick={onAddClick} className="mt-3">
            Add your first game
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {games.map((g) => (
            <GameCard
              key={g.id}
              game={g}
              onClick={() => openGame(g)}
              onTrophyChange={handleTrophyChange}
              onBackupToggle={handleBackupToggle}
            />
          ))}
        </div>
      )}

      <GameDetailModal
        game={selected}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSaved={load}
      />
    </div>
  )
}
