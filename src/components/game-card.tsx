'use client'

import Image from 'next/image'
import { Heart, Star, Trophy, Upload } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Game, STATUS_META, TROPHY_META, TROPHY_CYCLE } from "@/lib/types"
import type { Trophy } from "@/lib/types"
import { toast } from 'sonner'

interface GameCardProps {
  game: Game
  onClick?: () => void
  compact?: boolean
  onTrophyChange?: (gameId: string, trophy: Trophy) => Promise<void> | void
  onBackupToggle?: (gameId: string, backedUp: boolean) => Promise<void> | void
}

export function GameCard({ game, onClick, onTrophyChange, onBackupToggle }: GameCardProps) {
  const meta = STATUS_META[game.status]
  const isPlayed = game.status === 'played'
  const trophyMeta = game.trophy ? TROPHY_META[game.trophy] : null

  const cycleTrophy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isPlayed || !onTrophyChange) return
    const currentIdx = TROPHY_CYCLE.indexOf(game.trophy ?? null)
    const nextIdx = (currentIdx + 1) % TROPHY_CYCLE.length
    const next = TROPHY_CYCLE[nextIdx]
    await onTrophyChange(game.id, next)
    if (next) {
      toast.success(`Trophy: ${TROPHY_META[next].label}`)
    } else {
      toast.success('Trophy cleared')
    }
  }

  const toggleBackup = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!onBackupToggle) return
    const next = !game.backedUp
    await onBackupToggle(game.id, next)
    toast.success(next ? 'Marked as backed up' : 'Backup removed')
  }

  return (
    <button
      onClick={onClick}
      className="group relative text-left rounded-xl overflow-hidden bg-card border border-border hover:border-foreground/20 hover:shadow-lg transition-all"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
        {game.coverUrl ? (
          <Image
            src={game.coverUrl}
            alt={game.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 200px"
            className="object-cover transition-transform group-hover:scale-105"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-muted-foreground">
            {game.title}
          </div>
        )}

        {/* favorite heart */}
        {game.favorite && (
          <div className="absolute top-2 right-2 z-10">
            <div className="rounded-full bg-black/50 backdrop-blur-sm p-1.5">
              <Heart size={14} className="fill-rose-500 text-rose-500" />
            </div>
          </div>
        )}

        {/* status badge */}
        {game.status && (
          <div className="absolute top-2 left-2 z-10">
            <span className={cn('text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm', meta.badge)}>
              {meta.label}
            </span>
          </div>
        )}

        {/* gradient overlay with title */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-8">
          <h3 className="text-white text-sm font-semibold line-clamp-2 leading-tight">
            {game.title}
          </h3>
          {game.releaseYear && (
            <p className="text-white/70 text-xs mt-0.5">{game.releaseYear}</p>
          )}
        </div>
      </div>

      {/* footer with rating + hours + trophy + backup */}
      <div className="p-2 flex items-center justify-between">
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              size={11}
              className={
                game.rating && s <= game.rating
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-transparent text-muted-foreground/30'
              }
            />
          ))}
        </div>
        <div className="flex items-center gap-1">
          {/* Backup icon — only shown when backedUp=true (nothing/empty when not backed up) */}
          {game.backedUp && (
            <span
              role="button"
              tabIndex={0}
              onClick={toggleBackup}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleBackup(e as any) } }}
              title="Backed up — click to remove backup"
              className={cn(
                'inline-flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500 transition-transform',
                onBackupToggle && 'cursor-pointer hover:scale-125',
              )}
            >
              <Upload size={10} className="text-white" />
            </span>
          )}
          {isPlayed && (
            <span
              role="button"
              tabIndex={0}
              onClick={cycleTrophy}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycleTrophy(e as any) } }}
              title={trophyMeta ? `${trophyMeta.label} trophy — click to change` : 'No trophy — click to award'}
              className={cn(
                'inline-flex items-center transition-transform',
                onTrophyChange && 'cursor-pointer hover:scale-125',
              )}
            >
              <Trophy
                size={13}
                className={cn(
                  trophyMeta
                    ? ''
                    : 'text-muted-foreground/20 group-hover:text-muted-foreground/40',
                )}
                style={trophyMeta ? { color: trophyMeta.color, fill: trophyMeta.fill } : undefined}
              />
            </span>
          )}
          {game.hoursPlayed != null && game.hoursPlayed > 0 && (
            <span className="text-[10px] text-muted-foreground tabular-nums">
              {Math.round(game.hoursPlayed)}h
            </span>
          )}
        </div>
      </div>
    </button>
  )
}
