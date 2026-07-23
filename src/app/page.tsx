'use client'

import { useState } from 'react'
import { LibraryView } from '@/components/library-view'
import { ListsView } from '@/components/lists-view'
import { StatsView } from '@/components/stats-view'
import { SettingsView } from '@/components/settings-view'
import { UpcomingView } from '@/components/upcoming-view'
import { AddGameModal } from '@/components/add-game-modal'
import { Gamepad2, Library as LibraryIcon, List, TrendingUp, Settings as SettingsIcon, Calendar, Plus, Sun, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useTheme } from 'next-themes'

type Tab = 'library' | 'upcoming' | 'lists' | 'stats' | 'settings'

const TABS: Array<{ key: Tab; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { key: 'library', label: 'Library', icon: LibraryIcon },
  { key: 'upcoming', label: 'Upcoming', icon: Calendar },
  { key: 'lists', label: 'Lists', icon: List },
  { key: 'stats', label: 'Stats', icon: TrendingUp },
  { key: 'settings', label: 'Settings', icon: SettingsIcon },
]

export default function Home() {
  const [tab, setTab] = useState<Tab>('library')
  const [refreshKey, setRefreshKey] = useState(0)
  const [addOpen, setAddOpen] = useState(false)
  const { theme, setTheme } = useTheme()

  const refresh = () => setRefreshKey((k) => k + 1)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-6">
          <button
            onClick={() => setTab('library')}
            className="flex items-center gap-2 font-bold text-lg hover:opacity-80 transition"
          >
            <div className="bg-foreground text-background rounded-md p-1">
              <Gamepad2 size={18} />
            </div>
            <span>
              Backloggd<span className="text-muted-foreground font-normal"> Local</span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {TABS.map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                    tab === t.key
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted',
                  )}
                >
                  <Icon size={15} /> {t.label}
                </button>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="Toggle dark mode"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus size={14} className="mr-1.5" /> Add Game
            </Button>
          </div>
        </div>

        {/* Mobile tabs */}
        <nav className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap',
                  tab === t.key
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted',
                )}
              >
                <Icon size={13} /> {t.label}
              </button>
            )
          })}
        </nav>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {tab === 'library' && (
          <LibraryView refreshKey={refreshKey} onAddClick={() => setAddOpen(true)} />
        )}
        {tab === 'upcoming' && (
          <UpcomingView onAddClick={() => setAddOpen(true)} />
        )}
        {tab === 'lists' && (
          <ListsView refreshKey={refreshKey} onAddClick={() => setAddOpen(true)} />
        )}
        {tab === 'stats' && <StatsView refreshKey={refreshKey} />}
        {tab === 'settings' && <SettingsView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-4 text-xs text-muted-foreground flex items-center justify-between flex-wrap gap-2">
          <span>
            Backloggd Local — self-hosted game tracker
          </span>
          <span>
            Your data lives in <code className="bg-muted px-1.5 py-0.5 rounded">db/custom.db</code>
          </span>
        </div>
      </footer>

      <AddGameModal
        open={addOpen}
        onOpenChange={setAddOpen}
        onAdded={refresh}
      />
    </div>
  )
}
