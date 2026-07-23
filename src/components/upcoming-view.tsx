'use client'

import { useEffect, useState, useCallback } from 'react'
import Image from 'next/image'
import { Calendar, Loader2, AlertCircle, Plus, Check, ExternalLink, RefreshCw, Gamepad2, KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { format, parseISO, isToday, isTomorrow, differenceInDays } from 'date-fns'

interface UpcomingGame {
  rawgId: number
  name: string
  background_image: string | null
  released: string | null
  rating: number | null
  genres: string[]
  platforms: string[]
  metacritic: number | null
}

interface ReleaseDay {
  date: string
  games: UpcomingGame[]
}

export function UpcomingView({ onAddClick }: { onAddClick?: () => void }) {
  const [days, setDays] = useState<ReleaseDay[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addingId, setAddingId] = useState<number | null>(null)
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set())
  const [libraryTitles, setLibraryTitles] = useState<Set<string>>(new Set())
  const [libraryRawgIds, setLibraryRawgIds] = useState<Set<number>>(new Set())

  const loadLibrary = async () => {
    try {
      const r = await fetch('/api/games?')
      const d = await r.json()
      const titles = new Set((d.games ?? []).map((g: any) => g.title.trim().toLowerCase()))
      const rawgIds = new Set((d.games ?? []).map((g: any) => g.rawgId).filter(Boolean))
      setLibraryTitles(titles)
      setLibraryRawgIds(rawgIds)
    } catch {}
  }

  const fetchUpcoming = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // Step 1: Get the RAWG API key from our existing settings endpoint
      const settingsRes = await fetch('/api/settings')
      if (!settingsRes.ok) throw new Error('Failed to load settings')
      const settingsData = await settingsRes.json()
      const apiKey = settingsData.rawgApiKey?.trim()

      if (!apiKey) {
        setError('RAWG API key not set. Go to Settings and add your free API key to see upcoming releases.')
        setLoading(false)
        return
      }

      // Step 2: Fetch upcoming games directly from RAWG (CORS allowed)
      const today = new Date()
      const next30 = new Date(today)
      next30.setDate(next30.getDate() + 30)
      const fromDate = today.toISOString().split('T')[0]
      const toDate = next30.toISOString().split('T')[0]

      const allGames: any[] = []
      // Fetch up to 3 pages (60 games max) — RAWG returns 20 per page
      for (let page = 1; page <= 3; page++) {
        // Build URL manually to avoid URLSearchParams encoding issues with commas
        const url = `https://api.rawg.io/api/games?key=${encodeURIComponent(apiKey)}&dates=${fromDate},${toDate}&ordering=released&page_size=20&page=${page}`
        const r = await fetch(url)
        if (!r.ok) {
          // 404 from RAWG usually means no results for the query — not a real error
          if (r.status === 404) break
          if (r.status === 429) break // rate limited — use what we have
          // Try to read error body for more context
          let detail = `Status ${r.status}`
          try { const errBody = await r.json(); detail = errBody.detail || errBody.error || detail } catch {}
          throw new Error(`RAWG API error: ${detail}`)
        }
        const data = await r.json()
        const results = data.results ?? []
        if (results.length === 0) break
        allGames.push(...results)
      }

      // Step 3: Group by release date
      const grouped: Record<string, UpcomingGame[]> = {}
      for (const g of allGames) {
        const date = g.released ?? 'TBA'
        if (!grouped[date]) grouped[date] = []
        grouped[date].push({
          rawgId: g.id,
          name: g.name,
          background_image: g.background_image,
          released: g.released,
          rating: g.rating,
          genres: (g.genres ?? []).map((x: any) => x.name),
          platforms: (g.platforms ?? []).map((x: any) => x.platform?.name).filter(Boolean),
          metacritic: g.metacritic,
        })
      }

      // Sort dates chronologically
      const sortedDates = Object.keys(grouped).sort()
      const releaseDays = sortedDates.map((date) => ({
        date,
        games: grouped[date],
      }))

      setDays(releaseDays)
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load upcoming releases')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUpcoming()
    loadLibrary()
  }, [fetchUpcoming])

  const isInLibrary = (game: UpcomingGame) => {
    if (game.rawgId && libraryRawgIds.has(game.rawgId)) return true
    if (libraryTitles.has(game.name.trim().toLowerCase())) return true
    return false
  }

  const addGame = async (game: UpcomingGame) => {
    if (isInLibrary(game) || addedIds.has(game.rawgId)) {
      toast.info(`"${game.name}" is already in your library`)
      return
    }
    setAddingId(game.rawgId)
    try {
      const r = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: game.name,
          coverUrl: game.background_image,
          releaseYear: game.released ? Number(game.released.slice(0, 4)) : null,
          genres: game.genres ?? [],
          platforms: game.platforms ?? [],
          status: 'wishlist',
          rawgId: game.rawgId,
        }),
      })
      if (!r.ok) {
        if (r.status === 409) {
          const d = await r.json()
          toast.info(d.error || 'Already in your library')
          return
        }
        throw new Error('add failed')
      }
      toast.success(`Added "${game.name}" to wishlist`)
      setAddedIds((prev) => new Set(prev).add(game.rawgId))
      loadLibrary()
    } catch (e: any) {
      toast.error(e?.message ?? 'Add failed')
    } finally {
      setAddingId(null)
    }
  }

  const formatDateLabel = (dateStr: string) => {
    if (dateStr === 'TBA') return 'TBA'
    try {
      const d = parseISO(dateStr)
      if (isToday(d)) return 'Today'
      if (isTomorrow(d)) return 'Tomorrow'
      const daysAway = differenceInDays(d, new Date())
      if (daysAway <= 7) return format(d, 'EEEE')
      return format(d, 'EEE, MMM d')
    } catch {
      return dateStr
    }
  }

  const formatFullDate = (dateStr: string) => {
    if (dateStr === 'TBA') return 'To Be Announced'
    try {
      return format(parseISO(dateStr), 'EEEE, MMMM d, yyyy')
    } catch {
      return dateStr
    }
  }

  const getRelativeDays = (dateStr: string) => {
    if (dateStr === 'TBA') return null
    try {
      const days = differenceInDays(parseISO(dateStr), new Date())
      if (days === 0) return null
      if (days === 1) return '1 day away'
      return `${days} days away`
    } catch {
      return null
    }
  }

  // --- Loading state ---
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="animate-spin text-muted-foreground" size={28} />
        <p className="text-sm text-muted-foreground">Fetching upcoming releases...</p>
      </div>
    )
  }

  // --- Error state (no API key or fetch failure) ---
  if (error) {
    const needsKey = error.toLowerCase().includes('api key')
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 max-w-md mx-auto text-center">
        <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
          {needsKey ? (
            <KeyRound size={24} className="text-muted-foreground" />
          ) : (
            <AlertCircle size={24} className="text-muted-foreground" />
          )}
        </div>
        <div>
          <h2 className="text-lg font-semibold">
            {needsKey ? 'API Key Required' : 'Unable to load upcoming releases'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{error}</p>
        </div>
        {!needsKey && (
          <Button variant="outline" onClick={fetchUpcoming} className="gap-2">
            <RefreshCw size={14} /> Retry
          </Button>
        )}
        {needsKey && onAddClick && (
          <p className="text-xs text-muted-foreground">
            You can add games from the RAWG search, which means you likely already have a key.
            Go to <strong>Settings</strong> to verify it&apos;s saved.
          </p>
        )}
      </div>
    )
  }

  // --- Empty state ---
  if (days.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Gamepad2 size={40} className="text-muted-foreground/40" />
        <p className="text-muted-foreground">No upcoming releases found for the next 30 days.</p>
        <Button variant="outline" onClick={fetchUpcoming} className="gap-2 mt-2">
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>
    )
  }

  // --- Main upcoming releases view ---
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Calendar size={22} /> Upcoming Releases
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Games releasing in the next 30 days
            {days.reduce((sum, d) => sum + d.games.length, 0) > 0 &&
              ` — ${days.reduce((sum, d) => sum + d.games.length, 0)} games`}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={fetchUpcoming} className="gap-1.5 text-muted-foreground">
          <RefreshCw size={13} /> Refresh
        </Button>
      </div>

      {/* Release days */}
      <div className="space-y-8">
        {days.map((day) => (
          <div key={day.date}>
            {/* Date header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className={cn(
                  'w-2.5 h-2.5 rounded-full flex-shrink-0',
                  day.date === 'TBA'
                    ? 'bg-muted-foreground/30'
                    : isToday(parseISO(day.date))
                    ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                    : isTomorrow(parseISO(day.date))
                    ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]'
                    : 'bg-sky-500/70',
                )} />
                <div>
                  <h2 className={cn(
                    'text-base font-bold tracking-tight',
                    day.date !== 'TBA' && isToday(parseISO(day.date)) && 'text-emerald-600 dark:text-emerald-400',
                  )}>
                    {formatDateLabel(day.date)}
                  </h2>
                  <p className="text-[11px] text-muted-foreground leading-tight">
                    {formatFullDate(day.date)}
                    {getRelativeDays(day.date) && (
                      <span className="ml-1.5 text-muted-foreground/70">
                        ({getRelativeDays(day.date)})
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground tabular-nums">
                {day.games.length} {day.games.length === 1 ? 'game' : 'games'}
              </span>
            </div>

            {/* Games grid for this date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {day.games.map((game) => {
                const inLib = isInLibrary(game) || addedIds.has(game.rawgId)
                return (
                  <div
                    key={game.rawgId}
                    className={cn(
                      'group relative flex gap-3 rounded-xl border p-3 transition-all duration-200',
                      inLib
                        ? 'border-border/50 bg-muted/20 opacity-75'
                        : 'border-border hover:border-foreground/15 hover:shadow-md hover:bg-card/50',
                    )}
                  >
                    {/* Cover */}
                    <div className="relative w-16 flex-shrink-0 rounded-lg overflow-hidden bg-muted" style={{ aspectRatio: '3/4' }}>
                      {game.background_image ? (
                        <Image
                          src={game.background_image}
                          alt={game.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Gamepad2 size={16} className="text-muted-foreground/30" />
                        </div>
                      )}
                      {/* Metacritic badge */}
                      {game.metacritic != null && game.metacritic > 0 && (
                        <div className={cn(
                          'absolute top-0.5 right-0.5 text-[9px] font-bold px-1 py-0.5 rounded-sm text-white',
                          game.metacritic >= 75
                            ? 'bg-emerald-600'
                            : game.metacritic >= 50
                            ? 'bg-amber-600'
                            : 'bg-rose-600',
                        )}>
                          {game.metacritic}
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <h3 className="text-sm font-semibold line-clamp-2 leading-tight group-hover:text-foreground transition-colors">
                          {game.name}
                        </h3>
                        {/* Genres */}
                        {game.genres.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {game.genres.slice(0, 3).map((genre) => (
                              <span
                                key={genre}
                                className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium"
                              >
                                {genre}
                              </span>
                            ))}
                          </div>
                        )}
                        {/* Platforms */}
                        {game.platforms.length > 0 && (
                          <p className="text-[11px] text-muted-foreground mt-1 line-clamp-1">
                            {game.platforms.slice(0, 4).join(', ')}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between mt-2">
                        {game.rating != null && game.rating > 0 && (
                          <div className="flex items-center gap-1">
                            <svg viewBox="0 0 24 24" fill="#facc15" className="w-3 h-3">
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                              {game.rating.toFixed(1)}
                            </span>
                          </div>
                        )}
                        {inLib ? (
                          <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <Check size={11} /> In Library
                          </span>
                        ) : (
                          <button
                            onClick={() => addGame(game)}
                            disabled={addingId === game.rawgId}
                            className="text-[10px] font-medium text-primary hover:text-foreground transition-colors flex items-center gap-1 disabled:opacity-50"
                          >
                            {addingId === game.rawgId ? (
                              <Loader2 size={11} className="animate-spin" />
                            ) : (
                              <Plus size={11} />
                            )}
                            Add to Wishlist
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <div className="pt-4 border-t text-center">
        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
          <ExternalLink size={11} />
          Data powered by{' '}
          <a
            href="https://rawg.io"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            RAWG.io
          </a>
          {' '}&mdash; Showing upcoming game releases from all platforms.
        </p>
      </div>
    </div>
  )
}