'use client'

import { useEffect, useState } from 'react'
import { GameCard } from '@/components/game-card'
import { GameDetailModal } from '@/components/game-detail-modal'
import { Game, Trophy } from '@/lib/types'
import { Trophy as TrophyIcon, Loader2, ArrowUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CompletionViewProps {
  refreshKey: number
}

type SortBy = 'year-asc' | 'year-desc'

export function CompletionView({ refreshKey }: CompletionViewProps) {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Game | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [sortBy, setSortBy] = useState<SortBy>('year-asc')

  const load = async () => {
    setLoading(true)
    // Fetch all gold-trophy games across every status (played, wishlist, backlog, etc.)
    const r = await fetch('/api/games?trophy=gold')
    const d = await r.json()
    setGames(d.games ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [refreshKey])

  const openGame = (g: Game) => {
    setSelected(g)
    setModalOpen(true)
  }

  // Sort games by release year
  const sortedGames = [...games].sort((a, b) => {
    const ya = a.releaseYear ?? 0
    const yb = b.releaseYear ?? 0
    return sortBy === 'year-asc' ? ya - yb : yb - ya
  })

  // Group games by decade for a nice visual timeline
  const byDecade: Record<string, Game[]> = {}
  for (const g of sortedGames) {
    if (!g.releaseYear) {
      const key = 'Unknown year'
      if (!byDecade[key]) byDecade[key] = []
      byDecade[key].push(g)
      continue
    }
    const decade = Math.floor(g.releaseYear / 10) * 10
    const key = `${decade}s`
    if (!byDecade[key]) byDecade[key] = []
    byDecade[key].push(g)
  }

  const decadeKeys = Object.keys(byDecade).sort((a, b) => {
    if (a === 'Unknown year') return 1
    if (b === 'Unknown year') return -1
    const na = parseInt(a)
    const nb = parseInt(b)
    return sortBy === 'year-asc' ? na - nb : nb - na
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <TrophyIcon size={22} className="text-amber-500 fill-amber-400" /> 100% Completion
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {games.length} {games.length === 1 ? 'game' : 'games'} with a gold trophy — auto-aggregated from all statuses (Played, Wishlist, Backlog, etc.)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ArrowUpDown size={14} className="text-muted-foreground" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
          >
            <option value="year-asc">Oldest first</option>
            <option value="year-desc">Newest first</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : games.length === 0 ? (
        <div className="text-center py-16 border border-dashed rounded-lg">
          <TrophyIcon size={40} className="mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground">No gold trophies yet.</p>
          <p className="text-xs text-muted-foreground mt-1">
            Open any played game and click the trophy icon until it turns gold 🥇
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {decadeKeys.map((decade) => (
            <div key={decade} className="space-y-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  {decade}
                </h2>
                <span className="text-xs text-muted-foreground/60">
                  ({byDecade[decade].length})
                </span>
                <div className="flex-1 h-px bg-border" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {byDecade[decade].map((g) => (
                  <GameCard key={g.id} game={g} onClick={() => openGame(g)} />
                ))}
              </div>
            </div>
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
