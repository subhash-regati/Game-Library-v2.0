'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Settings as SettingsIcon, ExternalLink, Check, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export function SettingsView() {
  const [key, setKey] = useState('')
  const [current, setCurrent] = useState<'set' | ''>('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        setCurrent(d.rawgApiKeySet ? 'set' : '')
        setLoading(false)
      })
  }, [])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const r = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawgApiKey: key.trim() }),
      })
      if (!r.ok) throw new Error('save failed')
      toast.success('Settings saved')
      setCurrent(key.trim() ? 'set' : '')
      setKey('')
    } catch (e: any) {
      toast.error(e?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <SettingsIcon size={22} /> Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">Configure your local install.</p>
      </div>

      <Card className="p-5 space-y-4">
        <div>
          <h2 className="font-semibold">RAWG API Key <span className="text-xs text-muted-foreground font-normal">(optional)</span></h2>
          <p className="text-sm text-muted-foreground mt-1">
            Adding a free RAWG API key unlocks full game metadata search (800k+ games) when adding
            new entries to your library. Without a key, you can still manually add games and use
            all other features.
          </p>
          <ol className="text-sm text-muted-foreground mt-3 space-y-1 list-decimal list-inside">
            <li>
              Visit{' '}
              <a
                href="https://rawg.io/apidocs"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground inline-flex items-center gap-0.5"
              >
                rawg.io/apidocs <ExternalLink size={11} />
              </a>
            </li>
            <li>Create a free account (30 seconds).</li>
            <li>Request an API key on your account page.</li>
            <li>Paste it below.</li>
          </ol>
        </div>

        {current === 'set' && (
          <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 rounded-md">
            <Check size={14} /> API key is configured.
          </div>
        )}

        <form onSubmit={save} className="space-y-2">
          <Label htmlFor="api-key">RAWG API Key</Label>
          <div className="flex gap-2">
            <Input
              id="api-key"
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder={current === 'set' ? '•••••••• (enter a new key to replace)' : 'paste your key...'}
            />
            <Button type="submit" disabled={saving || !key.trim()}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : 'Save'}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Stored locally in your SQLite database. Never sent anywhere except directly to RAWG.
          </p>
        </form>
      </Card>

      <Card className="p-5 space-y-2">
        <h2 className="font-semibold">About</h2>
        <p className="text-sm text-muted-foreground">
          <strong>Backloggd Local</strong> is a self-hosted game tracker inspired by Backloggd, built
          with Next.js, Prisma, and SQLite. Your entire library lives in a single SQLite file on this
          machine — no account, no sync, no ads.
        </p>
        <p className="text-xs text-muted-foreground pt-1">
          Database location: <code className="bg-muted px-1.5 py-0.5 rounded">db/custom.db</code>
        </p>
      </Card>
    </div>
  )
}
