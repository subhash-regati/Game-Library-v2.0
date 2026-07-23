// Seed script: pre-populate the local DB with a curated list of well-known games
// so the app is usable the moment it boots, without requiring a RAWG API key.
//
// Run with: bun run /home/z/my-project/scripts/seed.ts

import { db } from '../src/lib/db'

type SeedGame = {
  title: string
  coverUrl: string
  description: string
  releaseYear: number
  developer: string
  publisher: string
  genres: string[]
  platforms: string[]
  status?: '' | 'played' | 'playing' | 'backlog' | 'wishlist' | 'dropped'
  rating?: number | null
  hoursPlayed?: number | null
  favorite?: boolean
  trophy?: null | 'bronze' | 'silver' | 'gold'
}

// Using image URLs from media.steampowered.com (valve CDN) & rawg.io CDN — both publicly accessible.
const seedGames: SeedGame[] = [
  {
    title: 'Hollow Knight',
    coverUrl: 'https://media.steampowered.com/steam/apps/367520/library_600x900.jpg',
    description:
      'Forge your own path in Hollow Knight! An epic action adventure through a vast ruined kingdom of insects and heroes. Explore twisting caverns, ancient cities and deadly wastes; battle tainted creatures and befriend bizarre bugs; and solve ancient mysteries at the kingdom\'s heart.',
    releaseYear: 2017,
    developer: 'Team Cherry',
    publisher: 'Team Cherry',
    genres: ['Metroidvania', 'Indie', 'Platformer', 'Action'],
    platforms: ['PC', 'Switch', 'PS4', 'Xbox One'],
    status: 'played',
    rating: 5,
    hoursPlayed: 38,
    favorite: true,
    trophy: 'bronze',
  },
  {
    title: 'Elden Ring',
    coverUrl: 'https://media.steampowered.com/steam/apps/1245620/library_600x900.jpg',
    description:
      'THE NEW FANTASY ACTION RPG. Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring and become an Elden Lord in the Lands Between.',
    releaseYear: 2022,
    developer: 'FromSoftware',
    publisher: 'Bandai Namco',
    genres: ['RPG', 'Open World', 'Action', 'Souls-like'],
    platforms: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series X/S'],
    status: 'played',
    rating: 5,
    hoursPlayed: 120,
    favorite: true,
    trophy: 'gold',
  },
  {
    title: 'Hades',
    coverUrl: 'https://media.steampowered.com/steam/apps/1145360/library_600x900.jpg',
    description:
      'Hades is a god-like rogue-like dungeon crawler in which you defy the god of the dead as you hack and slash out of the Underworld of Greek myth.',
    releaseYear: 2020,
    developer: 'Supergiant Games',
    publisher: 'Supergiant Games',
    genres: ['Roguelike', 'Indie', 'Action', 'RPG'],
    platforms: ['PC', 'Switch', 'PS4', 'PS5', 'Xbox One', 'Xbox Series X/S'],
    status: 'played',
    rating: 5,
    hoursPlayed: 52,
    trophy: 'bronze',
  },
  {
    title: 'Disco Elysium',
    coverUrl: 'https://media.steampowered.com/steam/apps/632470/library_600x900.jpg',
    description:
      'Disco Elysium is a groundbreaking open world role playing game. You\'re a detective with a unique skill system at your disposal and a whole city block to carve your path across.',
    releaseYear: 2019,
    developer: 'ZA/UM',
    publisher: 'ZA/UM',
    genres: ['RPG', 'Narrative', 'CRPG'],
    platforms: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series X/S', 'Switch'],
    status: 'played',
    rating: 5,
    hoursPlayed: 45,
  },
  {
    title: 'The Witcher 3: Wild Hunt',
    coverUrl: 'https://media.steampowered.com/steam/apps/292030/library_600x900.jpg',
    description:
      'As war rages on throughout the Northern Realms, you take on the greatest contract of your life — tracking down the Child of Prophecy, a living weapon that can alter the shape of the world.',
    releaseYear: 2015,
    developer: 'CD Projekt Red',
    publisher: 'CD Projekt',
    genres: ['RPG', 'Open World', 'Action', 'Fantasy'],
    platforms: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series X/S', 'Switch'],
    status: 'played',
    rating: 5,
    hoursPlayed: 150,
    trophy: 'gold',
  },
  {
    title: 'Stardew Valley',
    coverUrl: 'https://media.steampowered.com/steam/apps/413150/library_600x900.jpg',
    description:
      'You\'ve inherited your grandfather\'s old farm plot in Stardew Valley. Armed with hand-me-down tools and a few coins, you set out to begin your new life.',
    releaseYear: 2016,
    developer: 'ConcernedApe',
    publisher: 'ConcernedApe',
    genres: ['Simulation', 'Farming', 'Indie', 'RPG'],
    platforms: ['PC', 'Switch', 'PS4', 'PS5', 'Xbox One', 'Xbox Series X/S', 'Mobile'],
    status: 'playing',
    rating: 5,
    hoursPlayed: 80,
  },
  {
    title: 'Baldur\'s Gate 3',
    coverUrl: 'https://media.steampowered.com/steam/apps/1086940/library_600x900.jpg',
    description:
      'Gather your party and return to the Forgotten Realms in a tale of fellowship and betrayal, sacrifice and survival, and the lure of absolute power.',
    releaseYear: 2023,
    developer: 'Larian Studios',
    publisher: 'Larian Studios',
    genres: ['RPG', 'CRPG', 'Turn-Based', 'Fantasy'],
    platforms: ['PC', 'PS5', 'Xbox Series X/S', 'Mac'],
    status: 'playing',
    rating: 5,
    hoursPlayed: 90,
  },
  {
    title: 'Outer Wilds',
    coverUrl: 'https://media.steampowered.com/steam/apps/753640/library_600x900.jpg',
    description:
      'Outer Wilds is an open world mystery about a solar system trapped in an endless time loop.',
    releaseYear: 2019,
    developer: 'Mobius Digital',
    publisher: 'Annapurna Interactive',
    genres: ['Mystery', 'Exploration', 'Indie', 'Adventure'],
    platforms: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series X/S', 'Switch'],
    status: 'played',
    rating: 5,
    hoursPlayed: 22,
  },
  {
    title: 'Celeste',
    coverUrl: 'https://media.steampowered.com/steam/apps/504230/library_600x900.jpg',
    description:
      'Help Madeline survive her inner demons on her journey to the top of Celeste Mountain.',
    releaseYear: 2018,
    developer: 'Maddy Makes Games',
    publisher: 'Maddy Makes Games',
    genres: ['Platformer', 'Indie', 'Difficult'],
    platforms: ['PC', 'Switch', 'PS4', 'Xbox One'],
    status: 'played',
    rating: 5,
    hoursPlayed: 14,
  },
  {
    title: 'Sekiro: Shadows Die Twice',
    coverUrl: 'https://media.steampowered.com/steam/apps/814380/library_600x900.jpg',
    description:
      'In Sekiro: Shadows Die Twice you are the "one-armed wolf", a disgraced and disfigured warrior rescued from the brink of death.',
    releaseYear: 2019,
    developer: 'FromSoftware',
    publisher: 'Activision',
    genres: ['Action', 'Souls-like', 'Stealth'],
    platforms: ['PC', 'PS4', 'Xbox One'],
    status: 'played',
    rating: 4,
    hoursPlayed: 55,
  },
  {
    title: 'Red Dead Redemption 2',
    coverUrl: 'https://media.steampowered.com/steam/apps/1174180/library_600x900.jpg',
    description:
      'America, 1899. Arthur Morgan and the Van der Linde gang are outlaws on the run.',
    releaseYear: 2018,
    developer: 'Rockstar Games',
    publisher: 'Rockstar Games',
    genres: ['Action', 'Open World', 'Western', 'Story Rich'],
    platforms: ['PC', 'PS4', 'Xbox One'],
    status: 'played',
    rating: 5,
    hoursPlayed: 110,
    trophy: 'silver',
  },
  {
    title: 'Portal 2',
    coverUrl: 'https://media.steampowered.com/steam/apps/620/library_600x900.jpg',
    description:
      'Portal 2 draws from the award-winning formula of innovative gameplay, story, and music.',
    releaseYear: 2011,
    developer: 'Valve',
    publisher: 'Valve',
    genres: ['Puzzle', 'First-Person', 'Sci-Fi', 'Comedy'],
    platforms: ['PC', 'PS3', 'Xbox 360', 'Mac', 'Linux'],
    status: 'played',
    rating: 5,
    hoursPlayed: 12,
  },
  {
    title: 'Hollow Knight: Silksong',
    coverUrl: 'https://media.steampowered.com/steam/apps/1503240/library_600x900.jpg',
    description:
      'Ascend to the haunted, beautiful kingdom of Hallownest in Hollow Knight: Silksong!',
    releaseYear: 2025,
    developer: 'Team Cherry',
    publisher: 'Team Cherry',
    genres: ['Metroidvania', 'Indie', 'Platformer', 'Action'],
    platforms: ['PC', 'Switch', 'PS4', 'PS5', 'Xbox One', 'Xbox Series X/S'],
    status: 'wishlist',
  },
  {
    title: 'Final Fantasy VII Rebirth',
    coverUrl: 'https://media.steampowered.com/steam/apps/2909400/library_600x900.jpg',
    description:
      'After escaping Midgar, Cloud and his friends set out on a journey across the planet in pursuit of Sephiroth.',
    releaseYear: 2024,
    developer: 'Square Enix',
    publisher: 'Square Enix',
    genres: ['JRPG', 'Action RPG', 'Open World'],
    platforms: ['PS5', 'PC'],
    status: 'backlog',
  },
  {
    title: 'Cyberpunk 2077',
    coverUrl: 'https://media.steampowered.com/steam/apps/1091500/library_600x900.jpg',
    description:
      'Cyberpunk 2077 is an open-world, action-adventure RPG set in the dark future of Night City.',
    releaseYear: 2020,
    developer: 'CD Projekt Red',
    publisher: 'CD Projekt',
    genres: ['RPG', 'Open World', 'Sci-Fi', 'FPS'],
    platforms: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series X/S'],
    status: 'dropped',
    rating: 3,
    hoursPlayed: 28,
  },
  {
    title: 'Death Stranding',
    coverUrl: 'https://media.steampowered.com/steam/apps/1190460/library_600x900.jpg',
    description:
      'From legendary game creator Hideo Kojima comes an all-new, genre-defying experience.',
    releaseYear: 2019,
    developer: 'Kojima Productions',
    publisher: '505 Games',
    genres: ['Action', 'Open World', 'Story Rich', 'Sci-Fi'],
    platforms: ['PC', 'PS4', 'PS5'],
    status: 'backlog',
  },
  {
    title: 'The Legend of Zelda: Tears of the Kingdom',
    coverUrl: 'https://media.steampowered.com/steam/apps/2570900/library_600x900.jpg',
    description:
      'The Legend of Zelda: Tears of the Kingdom is the sequel to The Legend of Zelda: Breath of the Wild.',
    releaseYear: 2023,
    developer: 'Nintendo EPD',
    publisher: 'Nintendo',
    genres: ['Action', 'Adventure', 'Open World'],
    platforms: ['Switch'],
    status: 'played',
    rating: 5,
    hoursPlayed: 95,
  },
  {
    title: 'Slay the Spire',
    coverUrl: 'https://media.steampowered.com/steam/apps/646570/library_600x900.jpg',
    description:
      'We fused cards, roguelikes, and deckbuilders to create the best single-player deckbuilder.',
    releaseYear: 2019,
    developer: 'MegaCrit',
    publisher: 'MegaCrit',
    genres: ['Roguelike', 'Deckbuilder', 'Card Game', 'Strategy'],
    platforms: ['PC', 'Switch', 'PS4', 'Xbox One', 'iOS', 'Android'],
    status: 'played',
    rating: 5,
    hoursPlayed: 200,
    favorite: true,
    trophy: 'silver',
  },
  {
    title: 'The Outer Worlds',
    coverUrl: 'https://media.steampowered.com/steam/apps/578650/library_600x900.jpg',
    description:
      'The Outer Worlds is a new single-player first-person sci-fi RPG from Obsidian Entertainment and Private Division.',
    releaseYear: 2019,
    developer: 'Obsidian Entertainment',
    publisher: 'Private Division',
    genres: ['RPG', 'FPS', 'Sci-Fi'],
    platforms: ['PC', 'PS4', 'Xbox One', 'Switch'],
    status: 'backlog',
  },
  {
    title: 'Animal Well',
    coverUrl: 'https://media.steampowered.com/steam/apps/2492220/library_600x900.jpg',
    description:
      'Hatch from your flower and explore a dense, interconnected labyrinth teeming with life.',
    releaseYear: 2024,
    developer: 'Billy Basso',
    publisher: 'Bigmode',
    genres: ['Metroidvania', 'Puzzle', 'Indie'],
    platforms: ['PC', 'PS5', 'Switch'],
    status: 'playing',
    rating: 5,
    hoursPlayed: 10,
  },
]

async function main() {
  console.log(`Seeding ${seedGames.length} games...`)

  await db.game.deleteMany({})
  await db.listItem.deleteMany({})
  await db.list.deleteMany({})

  for (const g of seedGames) {
    await db.game.create({
      data: {
        title: g.title,
        coverUrl: g.coverUrl,
        description: g.description,
        releaseYear: g.releaseYear,
        developer: g.developer,
        publisher: g.publisher,
        genres: g.genres.join(','),
        platforms: g.platforms.join(','),
        status: g.status ?? '',
        rating: g.rating ?? null,
        hoursPlayed: g.hoursPlayed ?? null,
        trophy: g.trophy ?? null,
        favorite: g.favorite ?? false,
        review: null,
      },
    })
  }

  // Create a "Best of All Time" list with the favorites
  const list = await db.list.create({
    data: {
      name: 'Best of All Time',
      description: 'Personal top picks — games that left a mark.',
    },
  })

  const favs = await db.game.findMany({
    where: { favorite: true },
    orderBy: { rating: 'desc' },
  })

  let order = 0
  for (const g of favs) {
    await db.listItem.create({
      data: { listId: list.id, gameId: g.id, order: order++ },
    })
  }

  console.log(`Seeded ${seedGames.length} games and 1 list with ${favs.length} entries.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
