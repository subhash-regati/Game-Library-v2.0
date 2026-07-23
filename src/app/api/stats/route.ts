import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/stats — aggregate stats for the dashboard
export async function GET() {
  const games = await db.game.findMany()

  const total = games.length
  const byStatus: Record<string, number> = {}
  const byGenre: Record<string, number> = {}
  const byYear: Record<string, number> = {}
  const byPlatform: Record<string, number> = {}
  const byRating: Record<string, number> = {}

  let totalHours = 0
  let totalRated = 0
  let ratingSum = 0

  for (const g of games) {
    byStatus[g.status || 'untracked'] = (byStatus[g.status || 'untracked'] ?? 0) + 1

    if (g.genres) {
      for (const genre of g.genres.split(',').map((s) => s.trim()).filter(Boolean)) {
        byGenre[genre] = (byGenre[genre] ?? 0) + 1
      }
    }
    if (g.platforms) {
      for (const p of g.platforms.split(',').map((s) => s.trim()).filter(Boolean)) {
        byPlatform[p] = (byPlatform[p] ?? 0) + 1
      }
    }
    if (g.releaseYear) {
      byYear[String(g.releaseYear)] = (byYear[String(g.releaseYear)] ?? 0) + 1
    }
    if (g.rating) {
      totalRated++
      ratingSum += g.rating
      byRating[`${g.rating}★`] = (byRating[`${g.rating}★`] ?? 0) + 1
    }
    if (g.hoursPlayed) totalHours += g.hoursPlayed
  }

  // Sort year ASC for chart
  const yearEntries = Object.entries(byYear).sort((a, b) => Number(a[0]) - Number(b[0]))

  return NextResponse.json({
    total,
    totalHours: Math.round(totalHours * 10) / 10,
    averageRating: totalRated ? Math.round((ratingSum / totalRated) * 100) / 100 : 0,
    favorites: games.filter((g) => g.favorite).length,
    byStatus,
    byGenre: Object.entries(byGenre).sort((a, b) => b[1] - a[1]),
    byYear: yearEntries,
    byPlatform: Object.entries(byPlatform).sort((a, b) => b[1] - a[1]),
    byRating,
  })
}
