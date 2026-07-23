'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Search, Loader2, Plus, AlertCircle, ExternalLink, Check } from 'lucide-react'
import { toast } from 'sonner'
import { SearchHit, Game } from '@/lib/types'
import { cn } from '@/lib/utils'

interface AddGameModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdded: () => void
}

export function AddGameModal({ open, onOpenChange, onAdded }: AddGameModalProps) {
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState<SearchHit[] | null>(null)
  const [source, setSource] = useState<'local' | 'rawg' | null>(null)
  const [addingId, setAddingId] = useState<string | number | null>(null)
  const [libraryGames, setLibraryGames] = useState<Game[]>([])

  // Fetch the user's existing library when the modal opens — used to mark duplicates
  useEffect(() => {
    if (open) {
      fetch('/api/games?')
        .then((r) => r.json())
        .then((d) => setLibraryGames(d.games ?? []))
        .catch(() => {})
    } else {
      // Reset state when modal closes
      setResults(null)
      setSource(null)
      setQuery('')
    }
  }, [open])

  // Build a quick lookup set of existing titles (lowercase) and rawgIds
  const existingTitles = new Set(libraryGames.map((g) => g.title.trim().toLowerCase()))
  const existingRawgIds = new Set(libraryGames.map((g) => g.rawgId).filter(Boolean))

  // Check if a search hit is already in the library
  const isDuplicate = (hit: SearchHit): boolean => {
    if (hit._local && hit.id) return true // local search results are by definition already in library
    if (hit.rawgId && existingRawgIds.has(hit.rawgId)) return true
    if (existingTitles.has(hit.name.trim().toLowerCase())) return true
    return false
  }

  const search = async () => {
    if (!query.trim()) return
    setSearching(true)
    setResults(null)
    try {
      const r = await fetch(`/api/games/search?q=${encodeURIComponent(query.trim())}`)
      const d = await r.json()
      if (d.error) {
        toast.error(d.error)
        setResults([])
      } else {
        setResults(d.results ?? [])
        setSource(d.source)
      }
    } catch (e: any) {
      toast.error(e?.message ?? 'Search failed')
    } finally {
      setSearching(false)
    }
  }

  const addFromHit = async (hit: SearchHit) => {
    // Client-side duplicate check — don't even hit the API if we know it's a dup
    if (isDuplicate(hit)) {
      toast.info(`"${hit.name}" is already in your library`)
      return
    }
    setAddingId(hit.rawgId ?? hit.id ?? 0)
    try {
      const body: any = {
        title: hit.name,
        coverUrl: hit.background_image,
        releaseYear: hit.released ? Number(hit.released.slice(0, 4)) : null,
        genres: hit.genres ?? [],
        platforms: hit.platforms ?? [],
        status: 'backlog', // default status
      }
      const r = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!r.ok) {
        if (r.status === 409) {
          const d = await r.json()
          toast.info(d.error || 'Already in your library')
          return
        }
        throw new Error('add failed')
      }
      toast.success(`Added "${hit.name}"`)
      onAdded()
      onOpenChange(false)
    } catch (e: any) {
      toast.error(e?.message ?? 'Add failed')
    } finally {
      setAddingId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add a game</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="search">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="search"><Search size={14} className="mr-1.5" /> Search</TabsTrigger>
            <TabsTrigger value="manual"><Plus size={14} className="mr-1.5" /> Manual</TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-3 mt-4">
            <div className="flex gap-2">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && search()}
                placeholder="Search games by name..."
                autoFocus
              />
              <Button onClick={search} disabled={searching}>
                {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
              </Button>
            </div>

            {source === 'local' && results && results.length > 0 && (
              <div className="text-xs text-muted-foreground bg-muted/40 px-3 py-2 rounded-md flex items-start gap-2">
                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                <div>
                  Showing results from your local library. Add a RAWG API key in{' '}
                  <strong>Settings</strong> to search the full RAWG database (800k+ games).
                </div>
              </div>
            )}

            {source === 'local' && results && results.length === 0 && (
              <div className="text-xs text-muted-foreground bg-muted/40 px-3 py-2 rounded-md flex items-start gap-2">
                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                <div>
                  No local matches. Add a free RAWG API key in <strong>Settings</strong> to search
                  the full database, or use the <strong>Manual</strong> tab to add a game by hand.
                </div>
              </div>
            )}

            {results && results.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[400px] overflow-y-auto pr-1">
                {results.map((hit, idx) => {
                  const dup = isDuplicate(hit)
                  const hitKey = hit.rawgId ?? hit.id ?? idx
                  return (
                    <div
                      key={hitKey}
                      onClick={() => !dup && addFromHit(hit)}
                      className={cn(
                        'flex gap-2 p-2 rounded-md border text-left transition-colors',
                        dup
                          ? 'border-primary/30 bg-primary/5 opacity-70 cursor-not-allowed'
                          : 'border-border hover:border-foreground/30 hover:bg-muted/50 cursor-pointer',
                        addingId === hitKey && 'opacity-50',
                      )}
                    >
                      <div className="relative w-10 h-14 flex-shrink-0 rounded overflow-hidden bg-muted">
                        {hit.background_image ? (
                          <Image
                            src={hit.background_image}
                            alt={hit.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-2">{hit.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {hit.released?.slice(0, 4) ?? '—'}
                          {hit.genres && hit.genres.length > 0 && ` • ${hit.genres.slice(0, 2).join(', ')}`}
                        </p>
                        {dup && (
                          <p className="text-[10px] text-primary font-medium mt-0.5 flex items-center gap-0.5">
                            <Check size={10} /> In your library
                          </p>
                        )}
                      </div>
                      {addingId === hitKey ? (
                        <Loader2 size={14} className="animate-spin self-center" />
                      ) : dup ? (
                        <div className="self-center pr-1">
                          <Check size={14} className="text-primary" />
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            )}

            {!results && !searching && (
              <p className="text-sm text-muted-foreground text-center py-8">
                Search by name to add games to your library.
              </p>
            )}

            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <ExternalLink size={12} />
                Get a free RAWG API key at{' '}
                <a href="https://rawg.io/apidocs" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
                  rawg.io/apidocs
                </a>{' '}
                — takes 30 seconds.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="manual" className="mt-4">
            <ManualAddForm
              existingTitles={existingTitles}
              onAdded={() => {
                onAdded()
                onOpenChange(false)
              }}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

function ManualAddForm({ onAdded, existingTitles }: { onAdded: () => void; existingTitles: Set<string> }) {
  const [title, setTitle] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [year, setYear] = useState('')
  const [developer, setDeveloper] = useState('')
  const [genres, setGenres] = useState('')
  const [platforms, setPlatforms] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [dupWarning, setDupWarning] = useState<string | null>(null)

  // Live duplicate warning as the user types the title
  useEffect(() => {
    const trimmed = title.trim().toLowerCase()
    if (trimmed && existingTitles.has(trimmed)) {
      setDupWarning(`"${title.trim()}" is already in your library`)
    } else {
      setDupWarning(null)
    }
  }, [title, existingTitles])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error('Title is required')
      return
    }
    // Client-side check before hitting the API
    if (existingTitles.has(title.trim().toLowerCase())) {
      toast.info(`"${title.trim()}" is already in your library`)
      return
    }
    setSaving(true)
    try {
      const r = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          coverUrl: coverUrl.trim() || null,
          releaseYear: year ? Number(year) : null,
          developer: developer.trim() || null,
          genres: genres.split(',').map((s) => s.trim()).filter(Boolean),
          platforms: platforms.split(',').map((s) => s.trim()).filter(Boolean),
          description: description.trim() || null,
          status: 'backlog',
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
      toast.success(`Added "${title}"`)
      onAdded()
    } catch (e: any) {
      toast.error(e?.message ?? 'Add failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Label htmlFor="m-title">Title *</Label>
          <Input
            id="m-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className={dupWarning ? 'border-amber-500 focus-visible:border-amber-500' : ''}
          />
          {dupWarning && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
              <AlertCircle size={11} /> {dupWarning}
            </p>
          )}
        </div>
        <div className="col-span-2">
          <Label htmlFor="m-cover">Cover URL</Label>
          <Input id="m-cover" value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="https://..." />
        </div>
        <div>
          <Label htmlFor="m-year">Release Year</Label>
          <Input id="m-year" type="number" value={year} onChange={(e) => setYear(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="m-dev">Developer</Label>
          <Input id="m-dev" value={developer} onChange={(e) => setDeveloper(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="m-genres">Genres (comma-separated)</Label>
          <Input id="m-genres" value={genres} onChange={(e) => setGenres(e.target.value)} placeholder="RPG, Action" />
        </div>
        <div>
          <Label htmlFor="m-plat">Platforms (comma-separated)</Label>
          <Input id="m-plat" value={platforms} onChange={(e) => setPlatforms(e.target.value)} placeholder="PC, Switch" />
        </div>
        <div className="col-span-2">
          <Label htmlFor="m-desc">Description</Label>
          <Textarea id="m-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
        </div>
      </div>
      <Button type="submit" disabled={saving || !!dupWarning} className="w-full">
        {saving ? 'Adding...' : 'Add to Library'}
      </Button>
    </form>
  )
}
