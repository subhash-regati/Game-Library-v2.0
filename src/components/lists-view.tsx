'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { GameCard } from '@/components/game-card'
import { GameDetailModal } from '@/components/game-detail-modal'
import { Game, GameListWithItems, GameList } from '@/lib/types'
import { List, Plus, Trash2, Loader2, Search, Check, X, ArrowUpDown } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { CompletionCircle } from '@/components/completion-circle'

interface ListsViewProps {
  refreshKey: number
  onAddClick: () => void
}

export function ListsView({ refreshKey, onAddClick }: ListsViewProps) {
  const [lists, setLists] = useState<GameList[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [list, setList] = useState<GameListWithItems | null>(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Game | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [creating, setCreating] = useState(false)
  // Add-games picker state
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerQuery, setPickerQuery] = useState('')
  const [allGames, setAllGames] = useState<Game[]>([])
  const [pickerLoading, setPickerLoading] = useState(false)
  const [addingIds, setAddingIds] = useState<Set<string>>(new Set())
  // Sort state for the currently selected list
  const [sortBy, setSortBy] = useState<'order' | 'rating' | 'year'>('order')

  const loadLists = async () => {
    const r = await fetch('/api/lists')
    const d = await r.json()
    const arr = d.lists ?? []
    setLists(arr)
    if (!selectedId && arr.length > 0) {
      setSelectedId(arr[0].id)
    }
    setLoading(false)
  }

  const loadList = async () => {
    if (!selectedId) return
    const r = await fetch(`/api/lists/${selectedId}`)
    const d = await r.json()
    setList(d.list)
  }

  useEffect(() => {
    loadLists()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey])

  useEffect(() => {
    loadList()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, refreshKey])

  const createList = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) {
      toast.error('Name required')
      return
    }
    setCreating(true)
    try {
      const r = await fetch('/api/lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim(), description: newDesc.trim() }),
      })
      if (!r.ok) throw new Error('create failed')
      const d = await r.json()
      toast.success('List created')
      setCreateOpen(false)
      setNewName('')
      setNewDesc('')
      await loadLists()
      // Auto-select the new list
      if (d.list?.id) setSelectedId(d.list.id)
    } catch (e: any) {
      toast.error(e?.message ?? 'Create failed')
    } finally {
      setCreating(false)
    }
  }

  const deleteList = async () => {
    if (!list) return
    if (!confirm(`Delete list "${list.name}"? (Games stay in your library.)`)) return
    await fetch(`/api/lists/${list.id}`, { method: 'DELETE' })
    setSelectedId(null)
    setList(null)
    await loadLists()
    toast.success('List deleted')
  }

  const openGame = (g: Game) => {
    setSelected(g)
    setModalOpen(true)
  }

  // Open the picker modal to add existing games to this list
  const openAddPicker = async () => {
    if (!list) return
    setPickerOpen(true)
    setPickerLoading(true)
    setPickerQuery('')
    try {
      const r = await fetch('/api/games?')
      const d = await r.json()
      setAllGames(d.games ?? [])
    } catch {
      toast.error('Failed to load games')
    } finally {
      setPickerLoading(false)
    }
  }

  // Add a game to the currently selected list
  const addGameToList = async (gameId: string) => {
    if (!list) return
    setAddingIds((prev) => new Set(prev).add(gameId))
    try {
      const r = await fetch(`/api/lists/${list.id}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId }),
      })
      if (r.ok) {
        toast.success('Added to list')
        // Optimistically update the list view
        const game = allGames.find((g) => g.id === gameId)
        if (game) {
          setList((prev) => prev ? {
            ...prev,
            items: [...prev.items, { id: `temp-${Date.now()}`, order: prev.items.length, game }],
          } : prev)
        }
        // Update the sidebar count
        setLists((prev) => prev.map((l) => l.id === list.id ? {
          ...l,
          _count: { items: (l._count?.items ?? 0) + 1 },
        } : l))
      } else if (r.status === 409) {
        toast.error('Already in list')
      } else {
        throw new Error('add failed')
      }
    } catch (e: any) {
      toast.error(e?.message ?? 'Add failed')
    } finally {
      setAddingIds((prev) => {
        const next = new Set(prev)
        next.delete(gameId)
        return next
      })
    }
  }

  // Remove a game from this list (shown in picker when game is already added)
  const removeGameFromList = async (gameId: string) => {
    if (!list) return
    try {
      await fetch(`/api/lists/${list.id}/items?gameId=${gameId}`, { method: 'DELETE' })
      toast.success('Removed from list')
      setList((prev) => prev ? {
        ...prev,
        items: prev.items.filter((it) => it.game.id !== gameId),
      } : prev)
      setLists((prev) => prev.map((l) => l.id === list.id ? {
        ...l,
        _count: { items: Math.max(0, (l._count?.items ?? 0) - 1) },
      } : l))
    } catch {
      toast.error('Remove failed')
    }
  }

  // Filter picker games by query
  const filteredPickerGames = pickerQuery.trim()
    ? allGames.filter((g) => g.title.toLowerCase().includes(pickerQuery.toLowerCase()))
    : allGames

  // Set of game IDs already in this list (for quick lookup)
  const listGameIds = new Set((list?.items ?? []).map((it) => it.game.id))

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <List size={22} /> Lists
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Curated collections of your games.
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button><Plus size={14} className="mr-1.5" /> New List</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a new list</DialogTitle>
            </DialogHeader>
            <form onSubmit={createList} className="space-y-3">
              <div>
                <Label htmlFor="l-name">Name *</Label>
                <Input id="l-name" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
              </div>
              <div>
                <Label htmlFor="l-desc">Description</Label>
                <Textarea id="l-desc" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={3} />
              </div>
              <Button type="submit" disabled={creating} className="w-full">
                {creating ? 'Creating...' : 'Create List'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-[220px_1fr] gap-4">
        {/* List sidebar */}
        <div className="space-y-1">
          {lists.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No lists yet. Click <strong>New List</strong> to create one.
            </p>
          )}
          {lists.map((l) => (
            <button
              key={l.id}
              onClick={() => setSelectedId(l.id)}
              className={cn(
                'w-full text-left px-3 py-2 rounded-md text-sm transition-colors',
                selectedId === l.id
                  ? 'bg-foreground text-background'
                  : 'hover:bg-muted',
              )}
            >
              <div className="font-medium truncate">{l.name}</div>
              <div className={cn('text-xs', selectedId === l.id ? 'text-background/70' : 'text-muted-foreground')}>
                {l._count?.items ?? 0} {(l._count?.items ?? 0) === 1 ? 'game' : 'games'}
              </div>
            </button>
          ))}
        </div>

        {/* List contents */}
        <div className="space-y-3">
          {!list ? (
            <div className="text-center py-16 border border-dashed rounded-lg">
              <p className="text-muted-foreground">Select a list to view its games.</p>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-semibold">{list.name}</h2>
                  {list.description && (
                    <p className="text-sm text-muted-foreground">{list.description}</p>
                  )}
                  {/* Completion circle — % of games in this list marked as "played" */}
                  {list.items.length > 0 && (
                    <div className="flex items-center gap-3 mt-2">
                      <CompletionCircle
                        percent={
                          (list.items.filter((it) => it.game.status === 'played').length /
                            list.items.length) *
                          100
                        }
                        size={40}
                      />
                      <span className="text-xs text-muted-foreground">
                        {list.items.filter((it) => it.game.status === 'played').length} of{' '}
                        {list.items.length} played
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button variant="outline" size="sm" onClick={openAddPicker}>
                    <Plus size={14} className="mr-1.5" /> Add Games
                  </Button>
                  <Button variant="ghost" size="sm" onClick={deleteList} className="text-destructive hover:text-destructive">
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>

              {/* Sort dropdown — only visible when list has games */}
              {list.items.length > 0 && (
                <div className="flex items-center gap-2">
                  <ArrowUpDown size={14} className="text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'order' | 'rating' | 'year')}
                    className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
                  >
                    <option value="order">My order</option>
                    <option value="rating">My rating (high to low)</option>
                    <option value="year">Release date (new to old)</option>
                  </select>
                </div>
              )}

              {list.items.length === 0 ? (
                <div className="text-center py-12 border border-dashed rounded-lg">
                  <p className="text-muted-foreground text-sm">This list is empty.</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Click <strong>Add Games</strong> above to pick from your library.
                  </p>
                  <Button variant="outline" size="sm" onClick={openAddPicker} className="mt-3">
                    <Plus size={14} className="mr-1.5" /> Add Games
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {[...list.items]
                    .sort((a, b) => {
                      if (sortBy === 'rating') {
                        // High rating first; unrated (null) goes last
                        const ra = a.game.rating ?? 0
                        const rb = b.game.rating ?? 0
                        return rb - ra
                      }
                      if (sortBy === 'year') {
                        // Newer games first; unknown year (null) goes last
                        const ya = a.game.releaseYear ?? 0
                        const yb = b.game.releaseYear ?? 0
                        return yb - ya
                      }
                      // Default: user order (the `order` field from ListItem)
                      return a.order - b.order
                    })
                    .map((it) => (
                      <GameCard key={it.game.id} game={it.game} onClick={() => openGame(it.game)} />
                    ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Game detail modal (when clicking a game in a list) */}
      <GameDetailModal
        game={selected}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSaved={loadList}
      />

      {/* Add Games Picker Modal — the fix for the bug */}
      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add games to "{list?.name}"</DialogTitle>
          </DialogHeader>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={pickerQuery}
              onChange={(e) => setPickerQuery(e.target.value)}
              placeholder="Search your library..."
              className="pl-8"
              autoFocus
            />
          </div>

          {pickerLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-muted-foreground" />
            </div>
          ) : filteredPickerGames.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground">
              {allGames.length === 0
                ? 'Your library is empty. Add some games first.'
                : 'No games match your search.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[400px] overflow-y-auto pr-1">
              {filteredPickerGames.map((g) => {
                const inList = listGameIds.has(g.id)
                const adding = addingIds.has(g.id)
                return (
                  <div
                    key={g.id}
                    className={cn(
                      'flex gap-2 p-2 rounded-md border text-left transition-colors',
                      inList
                        ? 'border-primary/30 bg-primary/5'
                        : 'border-border hover:border-foreground/30 hover:bg-muted/50',
                    )}
                  >
                    <div className="relative w-10 h-14 flex-shrink-0 rounded overflow-hidden bg-muted">
                      {g.coverUrl ? (
                        <Image src={g.coverUrl} alt={g.title} fill className="object-cover" unoptimized />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-2">{g.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {g.releaseYear ?? '—'}
                        {g.status && ` • ${g.status}`}
                      </p>
                    </div>
                    <div className="flex items-center">
                      {inList ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-destructive hover:text-destructive"
                          onClick={() => removeGameFromList(g.id)}
                          title="Remove from list"
                        >
                          <Check size={14} className="mr-1 text-primary" />
                          <span className="text-xs">In list</span>
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2"
                          disabled={adding}
                          onClick={() => addGameToList(g.id)}
                        >
                          {adding ? <Loader2 size={12} className="animate-spin mr-1" /> : <Plus size={12} className="mr-1" />}
                          <span className="text-xs">Add</span>
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t">
            <span className="text-xs text-muted-foreground">
              {list?.items.length ?? 0} in list • {allGames.length} in library
            </span>
            <Button variant="outline" onClick={() => setPickerOpen(false)}>
              <X size={14} className="mr-1.5" /> Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
