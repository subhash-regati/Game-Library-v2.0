'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Heart, Trash2, Save, Star, Clock, Plus, Check, Trophy, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Game, GameStatus, STATUS_META, TROPHY_META, TROPHY_CYCLE } from "@/lib/types"
import type { Trophy } from "@/lib/types"
import { StarRating } from '@/components/star-rating'
import { cn } from '@/lib/utils'

interface GameDetailModalProps {
  game: Game | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

const ALL_STATUSES: GameStatus[] = ['played', 'playing', 'backlog', 'wishlist', 'dropped']

export function GameDetailModal({ game, open, onOpenChange, onSaved }: GameDetailModalProps) {
  const [status, setStatus] = useState<GameStatus>('')
  const [rating, setRating] = useState<number | null>(null)
  const [review, setReview] = useState('')
  const [hours, setHours] = useState<string>('')
  const [favorite, setFavorite] = useState(false)
  const [trophy, setTrophy] = useState<Trophy>(null)
  const [backedUp, setBackedUp] = useState(false)
  const [lists, setLists] = useState<Array<{ id: string; name: string; hasGame: boolean }>>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (game) {
      setStatus(game.status)
      setRating(game.rating)
      setReview(game.review ?? '')
      setHours(game.hoursPlayed != null ? String(game.hoursPlayed) : '')
      setFavorite(game.favorite)
      setTrophy(game.trophy)
      setBackedUp(game.backedUp)
      // fetch lists and check membership
      fetch('/api/lists')
        .then((r) => r.json())
        .then(async (data) => {
          const allLists = data.lists ?? []
          // Check which lists contain this game
          const enriched = await Promise.all(
            allLists.map(async (l: any) => {
              const r = await fetch(`/api/lists/${l.id}`)
              const d = await r.json()
              return {
                id: l.id,
                name: l.name,
                hasGame: (d.list?.items ?? []).some((it: any) => it.game.id === game.id),
              }
            }),
          )
          setLists(enriched)
        })
    }
  }, [game])

  if (!game) return null

  const save = async () => {
    setSaving(true)
    try {
      const hoursNum = hours.trim() === '' ? null : Number(hours)
      const res = await fetch(`/api/games/${game.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          rating,
          review,
          hoursPlayed: hoursNum,
          favorite,
          trophy: status === 'played' ? trophy : null,
          backedUp,
        }),
      })
      if (!res.ok) throw new Error('save failed')
      toast.success('Saved')
      onSaved()
      onOpenChange(false)
    } catch (e: any) {
      toast.error(e?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!confirm(`Delete "${game.title}" from your library?`)) return
    try {
      await fetch(`/api/games/${game.id}`, { method: 'DELETE' })
      toast.success('Removed from library')
      onSaved()
      onOpenChange(false)
    } catch {
      toast.error('Delete failed')
    }
  }

  const toggleList = async (listId: string, currentlyHas: boolean) => {
    if (currentlyHas) {
      await fetch(`/api/lists/${listId}/items?gameId=${game.id}`, { method: 'DELETE' })
      setLists((prev) => prev.map((l) => l.id === listId ? { ...l, hasGame: false } : l))
      toast.success('Removed from list')
    } else {
      const res = await fetch(`/api/lists/${listId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: game.id }),
      })
      if (res.ok) {
        setLists((prev) => prev.map((l) => l.id === listId ? { ...l, hasGame: true } : l))
        toast.success('Added to list')
      } else {
        toast.error('Already in list')
      }
    }
  }

  const genres = game.genres.split(',').map((s) => s.trim()).filter(Boolean)
  const platforms = game.platforms.split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">{game.title}</DialogTitle>
        </DialogHeader>

        <div className="grid md:grid-cols-[200px_1fr] gap-6">
          {/* Left: cover + quick stats */}
          <div className="space-y-3">
            <div className="relative aspect-[2/3] w-full rounded-lg overflow-hidden bg-muted">
              {game.coverUrl ? (
                <Image
                  src={game.coverUrl}
                  alt={game.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-muted-foreground">
                  {game.title}
                </div>
              )}
            </div>
            <Button
              variant={favorite ? 'default' : 'outline'}
              size="sm"
              className="w-full"
              onClick={() => setFavorite((f) => !f)}
            >
              <Heart className={cn('mr-1.5', favorite && 'fill-current')} size={14} />
              {favorite ? 'Favorited' : 'Favorite'}
            </Button>
          </div>

          {/* Right: details + editing */}
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold">{game.title}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {[
                  game.releaseYear,
                  game.developer,
                ].filter(Boolean).join(' • ')}
              </p>
            </div>

            {genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {genres.map((g) => (
                  <Badge key={g} variant="secondary" className="text-xs">{g}</Badge>
                ))}
              </div>
            )}

            {game.description && (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {game.description}
              </p>
            )}

            {platforms.length > 0 && (
              <div className="text-xs">
                <span className="text-muted-foreground">Platforms: </span>
                <span>{platforms.join(', ')}</span>
              </div>
            )}

            {/* Status */}
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                Status
              </Label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_STATUSES.map((s) => {
                  const m = STATUS_META[s]
                  const active = status === s
                  return (
                    <button
                      key={s}
                      onClick={() => setStatus(active ? '' : s)}
                      className={cn(
                        'px-3 py-1 rounded-full text-xs font-medium border transition-colors',
                        active
                          ? cn(m.badge, 'border-transparent')
                          : 'border-border bg-background hover:bg-muted',
                      )}
                    >
                      {m.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Rating */}
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                Rating
              </Label>
              <StarRating value={rating} onChange={setRating} size={28} />
            </div>

            {/* Trophy (only for played games) */}
            {status === 'played' && (
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block flex items-center gap-1">
                  <Trophy size={12} /> Trophy
                  <span className="normal-case text-muted-foreground/70 ml-1">— click to cycle</span>
                </Label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const idx = TROPHY_CYCLE.indexOf(trophy ?? null)
                      const next = TROPHY_CYCLE[(idx + 1) % TROPHY_CYCLE.length]
                      setTrophy(next)
                    }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background hover:bg-muted text-xs font-medium transition-colors"
                  >
                    <Trophy
                      size={16}
                      style={trophy ? { color: TROPHY_META[trophy].color, fill: TROPHY_META[trophy].fill } : undefined}
                      className={trophy ? '' : 'text-muted-foreground/40'}
                    />
                    {trophy ? TROPHY_META[trophy].label : 'None'}
                  </button>
                  {trophy && (
                    <button
                      type="button"
                      onClick={() => setTrophy(null)}
                      className="text-xs text-muted-foreground hover:text-foreground underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Backup toggle */}
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block flex items-center gap-1">
                <Upload size={12} /> Backup Status
              </Label>
              <button
                type="button"
                onClick={() => setBackedUp((b) => !b)}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors',
                  backedUp
                    ? 'border-transparent bg-emerald-500 text-white'
                    : 'border-border bg-background hover:bg-muted',
                )}
              >
                <span className={cn(
                  'inline-flex items-center justify-center w-4 h-4 rounded-full',
                  backedUp ? 'bg-white/20' : 'bg-muted-foreground/20',
                )}>
                  <Upload size={10} className={backedUp ? 'text-white' : 'text-muted-foreground'} />
                </span>
                {backedUp ? 'Backed up' : 'Not backed up — click to mark'}
              </button>
            </div>

            {/* Hours */}
            <div>
              <Label htmlFor="hours" className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block flex items-center gap-1">
                <Clock size={12} /> Hours Played
              </Label>
              <Input
                id="hours"
                type="number"
                min="0"
                step="0.5"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="0"
                className="w-32"
              />
            </div>

            {/* Review */}
            <div>
              <Label htmlFor="review" className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                Review
              </Label>
              <Textarea
                id="review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="What did you think?"
                rows={4}
              />
            </div>

            {/* Lists */}
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                In Lists
              </Label>
              <div className="flex flex-wrap gap-1.5">
                {lists.length === 0 && (
                  <span className="text-xs text-muted-foreground">No lists yet — create some from the Lists tab.</span>
                )}
                {lists.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => toggleList(l.id, l.hasGame)}
                    className={cn(
                      'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border transition-colors',
                      l.hasGame
                        ? 'bg-primary text-primary-foreground border-transparent'
                        : 'border-border bg-background hover:bg-muted',
                    )}
                  >
                    {l.hasGame ? <Check size={12} /> : <Plus size={12} />}
                    {l.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <Button variant="destructive" size="sm" onClick={remove}>
                <Trash2 size={14} className="mr-1.5" /> Delete
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button onClick={save} disabled={saving}>
                  <Save size={14} className="mr-1.5" /> {saving ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
