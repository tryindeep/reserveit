import { db } from "..";

const films = [
  {
    name: "Interstellar",
    description: "A team of explorers travels beyond this galaxy to discover whether mankind has a future among the stars.",
    casts: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/watch?v=zSWdZVtXT7E",
    posterUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1800&q=85",
    language: "English",
    releaseDate: new Date("2014-11-07T00:00:00.000Z"),
    durationMins: 169,
  },
  {
    name: "Dune: Part Two",
    description: "Paul Atreides joins Chani and the Fremen on a journey of survival, loyalty, and the fate of Arrakis.",
    casts: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"],
    director: "Denis Villeneuve",
    trailerUrl: "https://www.youtube.com/watch?v=Way9Dexny3w",
    posterUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1800&q=85",
    language: "English",
    releaseDate: new Date("2024-03-01T00:00:00.000Z"),
    durationMins: 166,
  },
  {
    name: "Parasite",
    description: "A struggling family finds its way into the home of a wealthy household, setting an unexpected plan in motion.",
    casts: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong"],
    director: "Bong Joon-ho",
    trailerUrl: "https://www.youtube.com/watch?v=5xH0HfJHsaY",
    posterUrl: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1800&q=85",
    language: "Korean",
    releaseDate: new Date("2019-05-30T00:00:00.000Z"),
    durationMins: 132,
  },
  {
    name: "La La Land",
    description: "An aspiring actor and a jazz musician fall in love while trying to build their creative lives in Los Angeles.",
    casts: ["Ryan Gosling", "Emma Stone", "John Legend"],
    director: "Damien Chazelle",
    trailerUrl: "https://www.youtube.com/watch?v=0pdqf4P9MB8",
    posterUrl: "https://images.unsplash.com/photo-1514533212735-5df27d970db0?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1515894347714-54e8f5a3a95b?auto=format&fit=crop&w=1800&q=85",
    language: "English",
    releaseDate: new Date("2016-12-09T00:00:00.000Z"),
    durationMins: 128,
  },
  {
    name: "The Dark Knight",
    description: "Batman faces a criminal mastermind whose campaign of chaos tests Gotham and everyone trying to protect it.",
    casts: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/watch?v=EXeTwQWrcwY",
    posterUrl: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1800&q=85",
    language: "English",
    releaseDate: new Date("2008-07-18T00:00:00.000Z"),
    durationMins: 152,
  },
  {
    name: "Whiplash",
    description: "A young drummer pushes himself to the limit under the demanding eye of a celebrated music instructor.",
    casts: ["Miles Teller", "J. K. Simmons", "Paul Reiser"],
    director: "Damien Chazelle",
    trailerUrl: "https://www.youtube.com/watch?v=7d_jQycdQGo",
    posterUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1800&q=85",
    language: "English",
    releaseDate: new Date("2014-10-10T00:00:00.000Z"),
    durationMins: 106,
  },
  {
    name: "Arrival",
    description: "A linguist is asked to communicate with visitors from another world as the planet waits for answers.",
    casts: ["Amy Adams", "Jeremy Renner", "Forest Whitaker"],
    director: "Denis Villeneuve",
    trailerUrl: "https://www.youtube.com/watch?v=tFMo3UJ4B4g",
    posterUrl: "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1800&q=85",
    language: "English",
    releaseDate: new Date("2016-11-11T00:00:00.000Z"),
    durationMins: 116,
  },
  {
    name: "Spirited Away",
    description: "A resourceful young girl enters a mysterious world of spirits and must find a way to bring her family home.",
    casts: ["Rumi Hiiragi", "Miyu Irino", "Mari Natsuki"],
    director: "Hayao Miyazaki",
    trailerUrl: "https://www.youtube.com/watch?v=ByXuk9QqQkk",
    posterUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1800&q=85",
    language: "Japanese",
    releaseDate: new Date("2001-07-20T00:00:00.000Z"),
    durationMins: 125,
  },
  {
    name: "The Grand Budapest Hotel",
    description: "A legendary concierge and his young protégé become caught up in a caper involving a priceless painting.",
    casts: ["Ralph Fiennes", "Tony Revolori", "Saoirse Ronan"],
    director: "Wes Anderson",
    trailerUrl: "https://www.youtube.com/watch?v=1Fg5iWmQjwk",
    posterUrl: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=700&q=85",
    backdropUrl: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1800&q=85",
    language: "English",
    releaseDate: new Date("2014-03-28T00:00:00.000Z"),
    durationMins: 99,
  },
  {
    name: "Spider-Man: Into the Spider-Verse",
    description: "Miles Morales discovers what it means to be Spider-Man when heroes from other dimensions arrive in his city.",
    casts: ["Shameik Moore", "Jake Johnson", "Hailee Steinfeld"],
    director: "Bob Persichetti, Peter Ramsey, Rodney Rothman",
    trailerUrl: "https://www.youtube.com/watch?v=g4Hbz2jLxvQ",
    posterUrl: "https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg",
    backdropUrl: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1800&q=85",
    language: "English",
    releaseDate: new Date("2018-12-14T00:00:00.000Z"),
    durationMins: 117,
  },
];

const priceMultiplier: Record<string, number> = {
  STANDARD: 1,
  PREMIUM: 1.2,
  RECLINER: 1.5,
  VIP: 1.75,
};

async function main() {
  const theater = await db.theater.findFirst({
    where: { name: "Demo PVR", isActive: true },
    include: { screens: { include: { seats: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!theater) {
    throw new Error('Could not find the active "Demo PVR" theatre. Create/select the demo venue before seeding movie showtimes.');
  }
  const screen = theater.screens[0];
  if (!screen) throw new Error('"Demo PVR" has no screen. Create a screen and generate its seats before seeding showtimes.');
  if (!screen.seats.length) throw new Error(`"${screen.name}" has no generated seats. Generate its seat layout before seeding showtimes.`);

  console.log(`Adding sample films to ${theater.name} · ${screen.name}…`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let createdMovies = 0;
  let createdShowtimes = 0;

  for (const [index, film] of films.entries()) {
    let movie = await db.movie.findFirst({ where: { name: film.name } });
    if (!movie) {
      movie = await db.movie.create({ data: { ...film, releaseStatus: "RELEASED" } });
      createdMovies += 1;
      console.log(`  + Film: ${movie.name}`);
    } else if (
      film.name === "Spider-Man: Into the Spider-Verse" &&
      movie.posterUrl !== film.posterUrl
    ) {
      movie = await db.movie.update({
        where: { id: movie.id },
        data: { posterUrl: film.posterUrl },
      });
      console.log(`  ↻ Corrected poster: ${movie.name}`);
    }

    await db.theaterMovie.upsert({
      where: { theaterId_movieId: { theaterId: theater.id, movieId: movie.id } },
      create: { theaterId: theater.id, movieId: movie.id },
      update: {},
    });

    const existingFuture = await db.showtime.findFirst({
      where: { movieId: movie.id, screenId: screen.id, startTime: { gte: new Date() } },
    });
    if (existingFuture) {
      console.log(`  · Showtime already exists: ${movie.name}`);
      continue;
    }

    const startTime = new Date(today);
    startTime.setDate(startTime.getDate() + index + 1);
    startTime.setHours(18, 0, 0, 0);
    const endTime = new Date(startTime.getTime() + (movie.durationMins ?? 150) * 60_000);
    const basePrice = 250;

    await db.$transaction(async (tx) => {
      const showtime = await tx.showtime.create({
        data: { movieId: movie!.id, screenId: screen.id, startTime, endTime, price: basePrice },
      });
      await tx.showtimeSeat.createMany({
        data: screen.seats.map((seat) => ({
          showtimeId: showtime.id,
          seatId: seat.id,
          price: Math.round(basePrice * (priceMultiplier[seat.seatType] ?? 1) * 100) / 100,
          status: "AVAILABLE",
        })),
      });
    });
    createdShowtimes += 1;
    console.log(`  + Showtime: ${movie.name} · ${startTime.toLocaleDateString()} · 6:00 PM`);
  }

  console.log(`Done. Added ${createdMovies} films and ${createdShowtimes} showtimes. Existing entries were kept.`);
}

main()
  .catch((error) => {
    console.error("Movie seed failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
