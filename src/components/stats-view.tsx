'use client'

import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { Stats as StatsType } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Loader2, Gamepad2, Clock, Star, Heart, TrendingUp } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  played: '#10b981',
  playing: '#0ea5e9',
  backlog: '#f59e0b',
  wishlist: '#d946ef',
  dropped: '#f43f5e',
  untracked: '#94a3b8',
}

const GENRE_COLORS = [
  '#10b981', '#0ea5e9', '#f59e0b', '#d946ef', '#f43f5e',
  '#8b5cf6', '#06b6d4', '#84cc16', '#ec4899', '#f97316',
  '#6366f1', '#14b8a6',
]

interface StatsViewProps {
  refreshKey: number
}

export function StatsView({ refreshKey }: StatsViewProps) {
  const [stats, setStats] = useState<StatsType | null>(null)

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then(setStats)
  }, [refreshKey])

  if (!stats) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    )
  }

  const statusData = Object.entries(stats.byStatus).map(([k, v]) => ({
    name: k.charAt(0).toUpperCase() + k.slice(1),
    value: v,
    fill: STATUS_COLORS[k] ?? '#94a3b8',
  }))

  const genreData = stats.byGenre.slice(0, 10).map(([name, value]) => ({ name, value }))

  const yearData = stats.byYear.map(([year, count]) => ({ year, count }))

  const platformData = stats.byPlatform.slice(0, 8)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <TrendingUp size={22} /> Stats
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">A snapshot of your gaming habits.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
            <Gamepad2 size={14} /> Total
          </div>
          <div className="text-2xl font-bold mt-1">{stats.total}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
            <Clock size={14} /> Hours
          </div>
          <div className="text-2xl font-bold mt-1">{stats.totalHours}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
            <Star size={14} /> Avg Rating
          </div>
          <div className="text-2xl font-bold mt-1">
            {stats.averageRating > 0 ? `${stats.averageRating}★` : '—'}
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
            <Heart size={14} /> Favorites
          </div>
          <div className="text-2xl font-bold mt-1">{stats.favorites}</div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Status pie */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3">By Status</h3>
          {statusData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={2}
                >
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Top genres */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3">Top Genres</h3>
          {genreData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={genreData} layout="vertical" margin={{ left: 30, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {genreData.map((_, i) => (
                    <Cell key={i} fill={GENRE_COLORS[i % GENRE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Releases by year */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3">Release Years</h3>
          {yearData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={yearData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Top platforms */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3">Top Platforms</h3>
          {platformData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={platformData.map(([name, value]) => ({ name, value }))} layout="vertical" margin={{ left: 50, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} />
                <Tooltip />
                <Bar dataKey="value" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </div>
  )
}
