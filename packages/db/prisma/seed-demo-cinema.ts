import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "..";

const partnerEmail = "client@reserveit.com";
const partnerName = "Demo Cinemas Pvt Ltd";
const theaterName = "Demo PVR";
const showtimeHours = [10, 14, 18];
const basePrice = 250;
const seatPriceMultiplier: Record<string, number> = {
  STANDARD: 1,
  PREMIUM: 1.25,
  RECLINER: 1.5,
  VIP: 2,
};

const films = [
  {
    name: "Inception",
    description:
      "A skilled thief enters shared dreams to carry out an unusually ambitious mission.",
    casts: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/watch?v=YoHD9XEInc0",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
    releaseDate: new Date("2010-07-16T00:00:00.000Z"),
    durationMins: 148,
  },
  {
    name: "Interstellar",
    description:
      "A team of explorers travels beyond this galaxy to search for a future for humanity.",
    casts: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/watch?v=zSWdZVtXT7E",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/2khhc03aoTG8nHtGvehEqvcFTDQ.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
    releaseDate: new Date("2014-11-07T00:00:00.000Z"),
    durationMins: 169,
  },
  {
    name: "The Dark Knight",
    description:
      "Batman faces a criminal mastermind whose campaign of chaos tests Gotham City.",
    casts: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/watch?v=EXeTwQWrcwY",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/cfT29Im5VDvjE0RpyKOSdCKZal7.jpg",
    releaseDate: new Date("2008-07-18T00:00:00.000Z"),
    durationMins: 152,
  },
  {
    name: "Oppenheimer",
    description:
      "A physicist leads a wartime research effort that changes the course of history.",
    casts: ["Cillian Murphy", "Emily Blunt", "Matt Damon"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/watch?v=uYPbbksJxIg",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
    releaseDate: new Date("2023-07-21T00:00:00.000Z"),
    durationMins: 180,
  },
  {
    name: "Dune: Part Two",
    description:
      "Paul Atreides joins Chani and the Fremen on a journey across Arrakis.",
    casts: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"],
    director: "Denis Villeneuve",
    trailerUrl: "https://www.youtube.com/watch?v=Way9Dexny3w",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    releaseDate: new Date("2024-03-01T00:00:00.000Z"),
    durationMins: 166,
  },
  {
    name: "Parasite",
    description:
      "A struggling family becomes entangled with a wealthy household through an unexpected plan.",
    casts: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong"],
    director: "Bong Joon-ho",
    trailerUrl: "https://www.youtube.com/watch?v=5xH0HfJHsaY",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
    releaseDate: new Date("2019-05-30T00:00:00.000Z"),
    durationMins: 132,
  },
  {
    name: "La La Land",
    description:
      "An actor and a jazz musician pursue their creative ambitions while building a life together.",
    casts: ["Ryan Gosling", "Emma Stone", "John Legend"],
    director: "Damien Chazelle",
    trailerUrl: "https://www.youtube.com/watch?v=0pdqf4P9MB8",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/17QOQENrIS5DvazwpqW6jrcWA1T.jpg",
    releaseDate: new Date("2016-12-09T00:00:00.000Z"),
    durationMins: 128,
  },
  {
    name: "Whiplash",
    description:
      "A young drummer pushes himself under the demanding guidance of a celebrated instructor.",
    casts: ["Miles Teller", "J. K. Simmons", "Paul Reiser"],
    director: "Damien Chazelle",
    trailerUrl: "https://www.youtube.com/watch?v=7d_jQycdQGo",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/1b0thlqquLMGrjHcxFVWSaZtTLC.jpg",
    releaseDate: new Date("2014-10-10T00:00:00.000Z"),
    durationMins: 106,
  },
  {
    name: "Arrival",
    description:
      "A linguist works to communicate with visitors from another world.",
    casts: ["Amy Adams", "Jeremy Renner", "Forest Whitaker"],
    director: "Denis Villeneuve",
    trailerUrl: "https://www.youtube.com/watch?v=tFMo3UJ4B4g",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/34AIyUtIbBictlaUBuGuurjJXiA.jpg",
    releaseDate: new Date("2016-11-11T00:00:00.000Z"),
    durationMins: 116,
  },
  {
    name: "Spirited Away",
    description:
      "A resourceful young girl enters a mysterious world of spirits and seeks a way home.",
    casts: ["Rumi Hiiragi", "Miyu Irino", "Mari Natsuki"],
    director: "Hayao Miyazaki",
    trailerUrl: "https://www.youtube.com/watch?v=ByXuk9QqQkk",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/Ab8mkHmkYADjU7wQiOkia9BzGvS.jpg",
    releaseDate: new Date("2001-07-20T00:00:00.000Z"),
    durationMins: 125,
  },
  {
    name: "Spider-Man: Into the Spider-Verse",
    description:
      "Miles Morales discovers what it means to be Spider-Man as heroes from other dimensions arrive.",
    casts: ["Shameik Moore", "Jake Johnson", "Hailee Steinfeld"],
    director: "Bob Persichetti, Peter Ramsey, Rodney Rothman",
    trailerUrl: "https://www.youtube.com/watch?v=g4Hbz2jLxvQ",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/12l15mrSSTsUeBmDynZeuuw1bCA.jpg",
    releaseDate: new Date("2018-12-14T00:00:00.000Z"),
    durationMins: 117,
  },
  {
    name: "The Grand Budapest Hotel",
    description:
      "A concierge and his protégé become caught up in a caper involving a priceless painting.",
    casts: ["Ralph Fiennes", "Tony Revolori", "Saoirse Ronan"],
    director: "Wes Anderson",
    trailerUrl: "https://www.youtube.com/watch?v=1Fg5iWmQjwk",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
    backdropUrl:
      "https://image.tmdb.org/t/p/w1280/1I0hhNG5KFvAEOMw21f4nr7Kgsi.jpg",
    releaseDate: new Date("2014-03-28T00:00:00.000Z"),
    durationMins: 99,
  },
];

function getIndiaDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
  };
}

function indiaShowtimeDate(
  year: number,
  month: number,
  day: number,
  hour: number,
) {
  return new Date(Date.UTC(year, month, day, hour) - 330 * 60_000);
}

async function main() {
  let partner = await db.user.findUnique({
    where: { email: partnerEmail },
    include: { ClientProfile: true },
  });
  let temporaryPassword: string | undefined;

  if (!partner) {
    temporaryPassword = randomBytes(24).toString("base64url");
    partner = await db.user.create({
      data: {
        email: partnerEmail,
        name: "Demo Cinema Partner",
        passwordHash: await bcrypt.hash(temporaryPassword, 12),
        role: "CLIENT",
        ClientProfile: {
          create: {
            businessName: partnerName,
            status: "APPROVED",
            approvedAt: new Date(),
          },
        },
      },
      include: { ClientProfile: true },
    });
    console.log(
      `Temporary partner password (${partnerEmail}): ${temporaryPassword}`,
    );
  } else if (partner.role !== "CLIENT") {
    throw new Error(
      `${partnerEmail} already exists but is not a client account.`,
    );
  }

  let client = partner.ClientProfile;
  if (!client) {
    client = await db.client.create({
      data: {
        userId: partner.id,
        businessName: partnerName,
        status: "APPROVED",
        approvedAt: new Date(),
      },
    });
  }

  let theater = await db.theater.findFirst({
    where: { name: theaterName, clientId: client.id },
  });
  if (!theater) {
    theater = await db.theater.create({
      data: {
        name: theaterName,
        city: "Bengaluru",
        state: "Karnataka",
        address: "MG Road, Bengaluru",
        pincode: "560001",
        totalScreens: 1,
        amenities: ["Parking", "Food and beverages", "Accessible seating"],
        clientId: client.id,
      },
    });
  }

  let screen = await db.screen.findFirst({
    where: { theaterId: theater.id, name: "Screen 1" },
  });
  if (!screen) {
    screen = await db.screen.create({
      data: {
        name: "Screen 1",
        totalSeats: 40,
        theaterId: theater.id,
        screenType: "STANDARD",
      },
    });
  }

  const seatRows = ["A", "B", "C", "D"];
  await db.seat.createMany({
    data: seatRows.flatMap((row) =>
      Array.from({ length: 10 }, (_, index) => ({
        screenId: screen!.id,
        row,
        number: index + 1,
        seatType: row === "D" ? ("PREMIUM" as const) : ("STANDARD" as const),
      })),
    ),
    skipDuplicates: true,
  });
  const seats = await db.seat.findMany({ where: { screenId: screen.id } });
  if (seats.length === 0) throw new Error("Screen 1 has no seats.");

  const movies = [];
  for (const film of films) {
    let movie = await db.movie.findFirst({ where: { name: film.name } });
    if (!movie) {
      movie = await db.movie.create({
        data: {
          ...film,
          language:
            film.name === "Parasite"
              ? "Korean"
              : film.name === "Spirited Away"
                ? "Japanese"
                : "English",
          releaseStatus: "RELEASED",
        },
      });
    } else {
      movie = await db.movie.update({
        where: { id: movie.id },
        data: {
          posterUrl: movie.posterUrl ?? film.posterUrl,
          backdropUrl: movie.backdropUrl ?? film.backdropUrl,
        },
      });
    }
    await db.theaterMovie.upsert({
      where: {
        theaterId_movieId: { theaterId: theater.id, movieId: movie.id },
      },
      create: { theaterId: theater.id, movieId: movie.id },
      update: {},
    });
    movies.push(movie);
  }

  const startDate = getIndiaDateParts(new Date());
  const firstDay = new Date(
    Date.UTC(startDate.year, startDate.month - 1, startDate.day + 1),
  );
  const lastDay = new Date(Date.UTC(2028, 11, 31));
  const schedule = [];
  let dayIndex = 0;
  for (
    const date = new Date(firstDay);
    date <= lastDay;
    date.setUTCDate(date.getUTCDate() + 1), dayIndex += 1
  ) {
    for (const [slotIndex, hour] of showtimeHours.entries()) {
      const movie =
        movies[(dayIndex * showtimeHours.length + slotIndex) % movies.length]!;
      const startTime = indiaShowtimeDate(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        hour,
      );
      schedule.push({
        movieId: movie.id,
        screenId: screen.id,
        startTime,
        endTime: new Date(
          startTime.getTime() + (movie.durationMins ?? 150) * 60_000,
        ),
        price: basePrice,
      });
    }
  }

  const existingShowtimes = await db.showtime.findMany({
    where: {
      screenId: screen.id,
      startTime: {
        gte: schedule[0]!.startTime,
        lt: indiaShowtimeDate(2029, 0, 1, 0),
      },
    },
    select: { startTime: true },
  });
  const existingTimes = new Set(
    existingShowtimes.map(({ startTime }) => startTime.getTime()),
  );
  const missingSchedule = schedule.filter(
    ({ startTime }) => !existingTimes.has(startTime.getTime()),
  );
  const scheduleBatches = new Map<string, typeof missingSchedule>();
  for (const showtime of missingSchedule) {
    const monthKey = showtime.startTime.toISOString().slice(0, 7);
    const batch = scheduleBatches.get(monthKey) ?? [];
    batch.push(showtime);
    scheduleBatches.set(monthKey, batch);
  }

  for (const [month, batch] of scheduleBatches) {
    await db.$transaction(async (tx) => {
      const created = await tx.showtime.createManyAndReturn({
        data: batch,
        select: { id: true, movieId: true, price: true },
      });
      const inventory = created.flatMap((showtime) =>
        seats.map((seat) => ({
          showtimeId: showtime.id,
          seatId: seat.id,
          price:
            Math.round(
              showtime.price * (seatPriceMultiplier[seat.seatType] ?? 1) * 100,
            ) / 100,
        })),
      );
      await tx.showtimeSeat.createMany({ data: inventory });
    });
    console.log(`Created ${batch.length} showtimes for ${month}.`);
  }

  console.log(
    JSON.stringify(
      {
        partnerEmail,
        theater: theater.name,
        moviesAddedOrFound: movies.length,
        showtimesAdded: missingSchedule.length,
        showtimesAlreadyPresent: schedule.length - missingSchedule.length,
        showtimeSeatsAdded: missingSchedule.length * seats.length,
        startsAt: schedule[0]?.startTime.toISOString(),
        endsAt: schedule.at(-1)?.startTime.toISOString(),
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error("Demo cinema seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
