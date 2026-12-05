import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "..";

const partnerEmail = "client@reserveit.com";
const partnerName = "Demo Cinemas Pvt Ltd";
const scheduleDays = 7;
const showtimeSlots = [
  { hour: 10, minute: 0 },
  { hour: 13, minute: 30 },
  { hour: 17, minute: 0 },
  { hour: 20, minute: 30 },
];
const seatPriceMultiplier: Record<string, number> = {
  STANDARD: 1,
  PREMIUM: 1.25,
  RECLINER: 1.5,
  VIP: 2,
};
const screenConfigs = [
  { name: "Screen 1", totalSeats: 120, screenType: "STANDARD", basePrice: 220 },
  { name: "IMAX", totalSeats: 180, screenType: "IMAX", basePrice: 350 },
  { name: "Gold Class", totalSeats: 64, screenType: "GOLD_CLASS", basePrice: 500 },
] as const;
const theaterConfigs = [
  {
    name: "Demo PVR",
    city: "Bengaluru",
    state: "Karnataka",
    address: "MG Road, Bengaluru",
    pincode: "560001",
    amenities: ["Parking", "Food and beverages", "Accessible seating"],
  },
  {
    name: "Metro Screens",
    city: "Mumbai",
    state: "Maharashtra",
    address: "Lokhandwala, Andheri West",
    pincode: "400053",
    amenities: ["Parking", "Food and beverages", "Recliner seating"],
  },
  {
    name: "Lakeview Cinemas",
    city: "Hyderabad",
    state: "Telangana",
    address: "Road No. 36, Jubilee Hills",
    pincode: "500033",
    amenities: ["Parking", "Food and beverages", "Accessible seating"],
  },
];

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
  minute: number,
) {
  return new Date(Date.UTC(year, month, day, hour, minute) - 330 * 60_000);
}

function createSeats(
  screenId: string,
  totalSeats: number,
  screenType: (typeof screenConfigs)[number]["screenType"],
) {
  const columns =
    screenType === "IMAX" ? 12 : screenType === "GOLD_CLASS" ? 8 : 10;
  const rows = Math.ceil(totalSeats / columns);
  return Array.from({ length: totalSeats }, (_, index) => {
    const rowIndex = Math.floor(index / columns);
    return {
      screenId,
      row: String.fromCharCode(65 + rowIndex),
      number: (index % columns) + 1,
      seatType:
        screenType === "GOLD_CLASS"
          ? ("RECLINER" as const)
          : rowIndex >= rows - 2
            ? ("PREMIUM" as const)
            : ("STANDARD" as const),
    };
  });
}

export async function seedDemoCinema(clientId: string) {
  const screens: {
    id: string;
    theaterIndex: number;
    screenIndex: number;
    basePrice: number;
  }[] = [];
  const seatsByScreen = new Map<string, { id: string; seatType: string }[]>();

  for (const [theaterIndex, config] of theaterConfigs.entries()) {
    let theater = await db.theater.findFirst({
      where: { name: config.name, clientId },
    });
    const theaterData = {
      ...config,
      description: `A modern cinema experience in ${config.city}.`,
      totalScreens: screenConfigs.length,
      isActive: true,
    };
    if (theater) {
      theater = await db.theater.update({
        where: { id: theater.id },
        data: theaterData,
      });
    } else {
      theater = await db.theater.create({
        data: { ...theaterData, clientId },
      });
    }

    for (const [screenIndex, screenConfig] of screenConfigs.entries()) {
      const screen = await db.screen.upsert({
        where: {
          theaterId_name: { theaterId: theater.id, name: screenConfig.name },
        },
        create: {
          name: screenConfig.name,
          totalSeats: screenConfig.totalSeats,
          screenType: screenConfig.screenType,
          theaterId: theater.id,
        },
        update: {
          totalSeats: screenConfig.totalSeats,
          screenType: screenConfig.screenType,
        },
      });
      await db.seat.createMany({
        data: createSeats(
          screen.id,
          screenConfig.totalSeats,
          screenConfig.screenType,
        ),
        skipDuplicates: true,
      });
      const seats = await db.seat.findMany({
        where: { screenId: screen.id },
        select: { id: true, seatType: true },
      });
      if (seats.length < screenConfig.totalSeats) {
        throw new Error(
          `${config.name} · ${screen.name} has an incomplete seat map.`,
        );
      }

      screens.push({
        id: screen.id,
        theaterIndex,
        screenIndex,
        basePrice: screenConfig.basePrice,
      });
      seatsByScreen.set(screen.id, seats);
    }

    const totalScreens = await db.screen.count({
      where: { theaterId: theater.id },
    });
    await db.theater.update({
      where: { id: theater.id },
      data: { totalScreens },
    });
  }

  const movies = [];
  for (const film of films) {
    const language =
      film.name === "Parasite"
        ? "Korean"
        : film.name === "Spirited Away"
          ? "Japanese"
          : "English";
    const data = { ...film, language, releaseStatus: "RELEASED" as const };
    const existing = await db.movie.findFirst({
      where: { name: film.name },
    });
    const movie = existing
      ? await db.movie.update({ where: { id: existing.id }, data })
      : await db.movie.create({ data });
    movies.push(movie);

    for (const config of theaterConfigs) {
      const theater = await db.theater.findFirst({
        where: { name: config.name, clientId },
        select: { id: true },
      });
      if (!theater) {
        throw new Error(`Could not find seeded cinema "${config.name}".`);
      }
      await db.theaterMovie.upsert({
        where: {
          theaterId_movieId: { theaterId: theater.id, movieId: movie.id },
        },
        create: { theaterId: theater.id, movieId: movie.id },
        update: {},
      });
    }
  }

  const now = new Date();
  const movieIds = movies.map(({ id }) => id);
  const screenIds = screens.map(({ id }) => id);
  const removed = await db.showtime.deleteMany({
    where: {
      screenId: { in: screenIds },
      movieId: { in: movieIds },
      startTime: { gte: now },
      bookings: { none: {} },
    },
  });

  const startDate = getIndiaDateParts(now);
  const windowEnd = indiaShowtimeDate(
    startDate.year,
    startDate.month - 1,
    startDate.day + scheduleDays,
    0,
    0,
  );
  const existingShowtimes = await db.showtime.findMany({
    where: {
      screenId: { in: screenIds },
      startTime: { lt: windowEnd },
      endTime: { gt: now },
    },
    select: { screenId: true, startTime: true, endTime: true },
  });
  const reserved = new Map<
    string,
    { startTime: Date; endTime: Date }[]
  >();
  for (const showtime of existingShowtimes) {
    const intervals = reserved.get(showtime.screenId) ?? [];
    intervals.push(showtime);
    reserved.set(showtime.screenId, intervals);
  }

  type DemoSchedule = {
    movieId: string;
    screenId: string;
    startTime: Date;
    endTime: Date;
    price: number;
  };
  const schedulesByDay = new Map<string, DemoSchedule[]>();
  let skippedOverlaps = 0;
  for (let dayIndex = 0; dayIndex < scheduleDays; dayIndex += 1) {
    const calendarDay = new Date(
      Date.UTC(startDate.year, startDate.month - 1, startDate.day + dayIndex),
    );
    const dateKey = calendarDay.toISOString().slice(0, 10);
    const dailySchedule: DemoSchedule[] = [];

    for (const screen of screens) {
      for (const [slotIndex, slot] of showtimeSlots.entries()) {
        const startTime = indiaShowtimeDate(
          calendarDay.getUTCFullYear(),
          calendarDay.getUTCMonth(),
          calendarDay.getUTCDate(),
          slot.hour,
          slot.minute,
        );
        if (startTime <= now) continue;

        const movie =
          movies[
            (dayIndex * showtimeSlots.length +
              slotIndex +
              screen.theaterIndex +
              screen.screenIndex) %
              movies.length
          ]!;
        const endTime = new Date(
          startTime.getTime() + (movie.durationMins ?? 150) * 60_000,
        );
        const intervals = reserved.get(screen.id) ?? [];
        if (
          intervals.some(
            (other) => other.startTime < endTime && other.endTime > startTime,
          )
        ) {
          skippedOverlaps += 1;
          continue;
        }

        const showtime = {
          movieId: movie.id,
          screenId: screen.id,
          startTime,
          endTime,
          price: screen.basePrice + (slotIndex >= 2 ? 40 : 0),
        };
        dailySchedule.push(showtime);
        intervals.push({ startTime, endTime });
        reserved.set(screen.id, intervals);
      }
    }
    schedulesByDay.set(dateKey, dailySchedule);
  }

  let showtimesCreated = 0;
  let showtimeSeatsCreated = 0;
  for (const [date, schedule] of schedulesByDay) {
    if (schedule.length === 0) continue;
    await db.$transaction(async (tx) => {
      const created = await tx.showtime.createManyAndReturn({
        data: schedule,
        select: { id: true, screenId: true, price: true },
      });
      const inventory = created.flatMap((showtime) =>
        (seatsByScreen.get(showtime.screenId) ?? []).map((seat) => ({
          showtimeId: showtime.id,
          seatId: seat.id,
          price:
            Math.round(
              showtime.price *
                (seatPriceMultiplier[seat.seatType] ?? 1) *
                100,
            ) / 100,
        })),
      );
      await tx.showtimeSeat.createMany({ data: inventory });
      showtimeSeatsCreated += inventory.length;
      showtimesCreated += created.length;
    });
    console.log(`Created ${schedule.length} showtimes for ${date}.`);
  }

  return {
    theaters: theaterConfigs.length,
    screens: screens.length,
    movies: movies.length,
    showtimesCreated,
    showtimeSeatsCreated,
    unbookedShowtimesRemoved: removed.count,
    skippedOverlaps,
  };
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

  console.log(JSON.stringify(await seedDemoCinema(client.id), null, 2));
}

if (import.meta.main) {
  main()
    .catch((error) => {
      console.error("Demo cinema seed failed:", error);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
