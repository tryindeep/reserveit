// Imports a dependency used by this module.
import { randomBytes } from "node:crypto";
// Imports a dependency used by this module.
import bcrypt from "bcryptjs";
// Imports a dependency used by this module.
import { db } from "..";

// Initializes partnerEmail for the surrounding logic.
const partnerEmail = "client@reserveit.com";
// Initializes partnerName for the surrounding logic.
const partnerName = "Demo Cinemas Pvt Ltd";
// Initializes scheduleDays for the surrounding logic.
const scheduleDays = 7;
// Initializes showtimeSlots for the surrounding logic.
const showtimeSlots = [
  // Adds the next value or expression to the surrounding configuration.
  { hour: 10, minute: 0 },
  // Adds the next value or expression to the surrounding configuration.
  { hour: 13, minute: 30 },
  // Adds the next value or expression to the surrounding configuration.
  { hour: 17, minute: 0 },
  // Adds the next value or expression to the surrounding configuration.
  { hour: 20, minute: 30 },
// Closes the current block, expression, or collection.
];
// Initializes seatPriceMultiplier for the surrounding logic.
const seatPriceMultiplier: Record<string, number> = {
  // Sets the STANDARD property in the surrounding object or type.
  STANDARD: 1,
  // Sets the PREMIUM property in the surrounding object or type.
  PREMIUM: 1.25,
  // Sets the RECLINER property in the surrounding object or type.
  RECLINER: 1.5,
  // Sets the VIP property in the surrounding object or type.
  VIP: 2,
// Closes the current block, expression, or collection.
};
// Initializes screenConfigs for the surrounding logic.
const screenConfigs = [
  // Adds the next value or expression to the surrounding configuration.
  { name: "Screen 1", totalSeats: 120, screenType: "STANDARD", basePrice: 220 },
  // Adds the next value or expression to the surrounding configuration.
  { name: "IMAX", totalSeats: 180, screenType: "IMAX", basePrice: 350 },
  // Adds the next value or expression to the surrounding configuration.
  { name: "Gold Class", totalSeats: 64, screenType: "GOLD_CLASS", basePrice: 500 },
// Adds the next value or expression to the surrounding configuration.
] as const;
// Initializes theaterConfigs for the surrounding logic.
const theaterConfigs = [
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Demo PVR",
    // Sets the city property in the surrounding object or type.
    city: "Bengaluru",
    // Sets the state property in the surrounding object or type.
    state: "Karnataka",
    // Sets the address property in the surrounding object or type.
    address: "MG Road, Bengaluru",
    // Sets the pincode property in the surrounding object or type.
    pincode: "560001",
    // Sets the amenities property in the surrounding object or type.
    amenities: ["Parking", "Food and beverages", "Accessible seating"],
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Metro Screens",
    // Sets the city property in the surrounding object or type.
    city: "Mumbai",
    // Sets the state property in the surrounding object or type.
    state: "Maharashtra",
    // Sets the address property in the surrounding object or type.
    address: "Lokhandwala, Andheri West",
    // Sets the pincode property in the surrounding object or type.
    pincode: "400053",
    // Sets the amenities property in the surrounding object or type.
    amenities: ["Parking", "Food and beverages", "Recliner seating"],
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Lakeview Cinemas",
    // Sets the city property in the surrounding object or type.
    city: "Hyderabad",
    // Sets the state property in the surrounding object or type.
    state: "Telangana",
    // Sets the address property in the surrounding object or type.
    address: "Road No. 36, Jubilee Hills",
    // Sets the pincode property in the surrounding object or type.
    pincode: "500033",
    // Sets the amenities property in the surrounding object or type.
    amenities: ["Parking", "Food and beverages", "Accessible seating"],
  // Closes the current block, expression, or collection.
  },
// Closes the current block, expression, or collection.
];

// Initializes films for the surrounding logic.
const films = [
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Inception",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "A skilled thief enters shared dreams to carry out an unusually ambitious mission.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"],
    // Sets the director property in the surrounding object or type.
    director: "Christopher Nolan",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=YoHD9XEInc0",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2010-07-16T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 148,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Interstellar",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "A team of explorers travels beyond this galaxy to search for a future for humanity.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    // Sets the director property in the surrounding object or type.
    director: "Christopher Nolan",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=zSWdZVtXT7E",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/2khhc03aoTG8nHtGvehEqvcFTDQ.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2014-11-07T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 169,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "The Dark Knight",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "Batman faces a criminal mastermind whose campaign of chaos tests Gotham City.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    // Sets the director property in the surrounding object or type.
    director: "Christopher Nolan",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=EXeTwQWrcwY",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/cfT29Im5VDvjE0RpyKOSdCKZal7.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2008-07-18T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 152,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Oppenheimer",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "A physicist leads a wartime research effort that changes the course of history.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Cillian Murphy", "Emily Blunt", "Matt Damon"],
    // Sets the director property in the surrounding object or type.
    director: "Christopher Nolan",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=uYPbbksJxIg",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2023-07-21T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 180,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Dune: Part Two",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "Paul Atreides joins Chani and the Fremen on a journey across Arrakis.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"],
    // Sets the director property in the surrounding object or type.
    director: "Denis Villeneuve",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=Way9Dexny3w",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2024-03-01T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 166,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Parasite",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "A struggling family becomes entangled with a wealthy household through an unexpected plan.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong"],
    // Sets the director property in the surrounding object or type.
    director: "Bong Joon-ho",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=5xH0HfJHsaY",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2019-05-30T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 132,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "La La Land",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "An actor and a jazz musician pursue their creative ambitions while building a life together.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Ryan Gosling", "Emma Stone", "John Legend"],
    // Sets the director property in the surrounding object or type.
    director: "Damien Chazelle",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=0pdqf4P9MB8",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/17QOQENrIS5DvazwpqW6jrcWA1T.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2016-12-09T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 128,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Whiplash",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "A young drummer pushes himself under the demanding guidance of a celebrated instructor.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Miles Teller", "J. K. Simmons", "Paul Reiser"],
    // Sets the director property in the surrounding object or type.
    director: "Damien Chazelle",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=7d_jQycdQGo",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/1b0thlqquLMGrjHcxFVWSaZtTLC.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2014-10-10T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 106,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Arrival",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "A linguist works to communicate with visitors from another world.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Amy Adams", "Jeremy Renner", "Forest Whitaker"],
    // Sets the director property in the surrounding object or type.
    director: "Denis Villeneuve",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=tFMo3UJ4B4g",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/34AIyUtIbBictlaUBuGuurjJXiA.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2016-11-11T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 116,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Spirited Away",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "A resourceful young girl enters a mysterious world of spirits and seeks a way home.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Rumi Hiiragi", "Miyu Irino", "Mari Natsuki"],
    // Sets the director property in the surrounding object or type.
    director: "Hayao Miyazaki",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=ByXuk9QqQkk",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/Ab8mkHmkYADjU7wQiOkia9BzGvS.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2001-07-20T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 125,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "Spider-Man: Into the Spider-Verse",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "Miles Morales discovers what it means to be Spider-Man as heroes from other dimensions arrive.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Shameik Moore", "Jake Johnson", "Hailee Steinfeld"],
    // Sets the director property in the surrounding object or type.
    director: "Bob Persichetti, Peter Ramsey, Rodney Rothman",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=g4Hbz2jLxvQ",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/12l15mrSSTsUeBmDynZeuuw1bCA.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2018-12-14T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 117,
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the name property in the surrounding object or type.
    name: "The Grand Budapest Hotel",
    // Sets the description property in the surrounding object or type.
    description:
      // Adds the next value or expression to the surrounding configuration.
      "A concierge and his protégé become caught up in a caper involving a priceless painting.",
    // Sets the casts property in the surrounding object or type.
    casts: ["Ralph Fiennes", "Tony Revolori", "Saoirse Ronan"],
    // Sets the director property in the surrounding object or type.
    director: "Wes Anderson",
    // Sets the trailerUrl property in the surrounding object or type.
    trailerUrl: "https://www.youtube.com/watch?v=1Fg5iWmQjwk",
    // Sets the posterUrl property in the surrounding object or type.
    posterUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
    // Sets the backdropUrl property in the surrounding object or type.
    backdropUrl:
      // Adds the next value or expression to the surrounding configuration.
      "https://image.tmdb.org/t/p/w1280/1I0hhNG5KFvAEOMw21f4nr7Kgsi.jpg",
    // Sets the releaseDate property in the surrounding object or type.
    releaseDate: new Date("2014-03-28T00:00:00.000Z"),
    // Sets the durationMins property in the surrounding object or type.
    durationMins: 99,
  // Closes the current block, expression, or collection.
  },
// Closes the current block, expression, or collection.
];

// Defines the getIndiaDateParts helper or entry point.
function getIndiaDateParts(date: Date) {
  // Initializes parts for the surrounding logic.
  const parts = new Intl.DateTimeFormat("en-CA", {
    // Sets the timeZone property in the surrounding object or type.
    timeZone: "Asia/Kolkata",
    // Sets the year property in the surrounding object or type.
    year: "numeric",
    // Sets the month property in the surrounding object or type.
    month: "2-digit",
    // Sets the day property in the surrounding object or type.
    day: "2-digit",
  // Adds the next value or expression to the surrounding configuration.
  }).formatToParts(date);
  // Initializes values for the surrounding logic.
  const values = Object.fromEntries(
    // Adds the next value or expression to the surrounding configuration.
    parts.map(({ type, value }) => [type, value]),
  // Closes the current block, expression, or collection.
  );
  // Returns the computed value from the current function.
  return {
    // Sets the year property in the surrounding object or type.
    year: Number(values.year),
    // Sets the month property in the surrounding object or type.
    month: Number(values.month),
    // Sets the day property in the surrounding object or type.
    day: Number(values.day),
  // Closes the current block, expression, or collection.
  };
// Closes the current block, expression, or collection.
}

// Defines the indiaShowtimeDate helper or entry point.
function indiaShowtimeDate(
  // Sets the year property in the surrounding object or type.
  year: number,
  // Sets the month property in the surrounding object or type.
  month: number,
  // Sets the day property in the surrounding object or type.
  day: number,
  // Sets the hour property in the surrounding object or type.
  hour: number,
  // Sets the minute property in the surrounding object or type.
  minute: number,
// Adds the next value or expression to the surrounding configuration.
) {
  // Returns the computed value from the current function.
  return new Date(Date.UTC(year, month, day, hour, minute) - 330 * 60_000);
// Closes the current block, expression, or collection.
}

// Defines the createSeats helper or entry point.
function createSeats(
  // Sets the screenId property in the surrounding object or type.
  screenId: string,
  // Sets the totalSeats property in the surrounding object or type.
  totalSeats: number,
  // Sets the screenType property in the surrounding object or type.
  screenType: (typeof screenConfigs)[number]["screenType"],
// Adds the next value or expression to the surrounding configuration.
) {
  // Initializes columns for the surrounding logic.
  const columns =
    // Adds the next value or expression to the surrounding configuration.
    screenType === "IMAX" ? 12 : screenType === "GOLD_CLASS" ? 8 : 10;
  // Initializes rows for the surrounding logic.
  const rows = Math.ceil(totalSeats / columns);
  // Declares the return field or option in the current structure.
  return Array.from({ length: totalSeats }, (_, index) => {
    // Initializes rowIndex for the surrounding logic.
    const rowIndex = Math.floor(index / columns);
    // Returns the computed value from the current function.
    return {
      // Adds the next value or expression to the surrounding configuration.
      screenId,
      // Sets the row property in the surrounding object or type.
      row: String.fromCharCode(65 + rowIndex),
      // Sets the number property in the surrounding object or type.
      number: (index % columns) + 1,
      // Sets the seatType property in the surrounding object or type.
      seatType:
        // Adds the next value or expression to the surrounding configuration.
        screenType === "GOLD_CLASS"
          // Adds the next value or expression to the surrounding configuration.
          ? ("RECLINER" as const)
          // Adds the next value or expression to the surrounding configuration.
          : rowIndex >= rows - 2
            // Adds the next value or expression to the surrounding configuration.
            ? ("PREMIUM" as const)
            // Adds the next value or expression to the surrounding configuration.
            : ("STANDARD" as const),
    // Closes the current block, expression, or collection.
    };
  // Closes the current block, expression, or collection.
  });
// Closes the current block, expression, or collection.
}

// Adds the next value or expression to the surrounding configuration.
export async function seedDemoCinema(clientId: string) {
  // Initializes screens for the surrounding logic.
  const screens: {
    // Sets the id property in the surrounding object or type.
    id: string;
    // Sets the theaterIndex property in the surrounding object or type.
    theaterIndex: number;
    // Sets the screenIndex property in the surrounding object or type.
    screenIndex: number;
    // Sets the basePrice property in the surrounding object or type.
    basePrice: number;
  // Adds the next value or expression to the surrounding configuration.
  }[] = [];
  // Initializes seatsByScreen for the surrounding logic.
  const seatsByScreen = new Map<string, { id: string; seatType: string }[]>();

  // Iterates through the selected items to process them.
  for (const [theaterIndex, config] of theaterConfigs.entries()) {
    // Initializes theater for the surrounding logic.
    let theater = await db.theater.findFirst({
      // Sets the where property in the surrounding object or type.
      where: { name: config.name, clientId },
    // Closes the current block, expression, or collection.
    });
    // Initializes theaterData for the surrounding logic.
    const theaterData = {
      // Adds the remaining values from the referenced configuration or collection.
      ...config,
      // Sets the description property in the surrounding object or type.
      description: `A modern cinema experience in ${config.city}.`,
      // Sets the totalScreens property in the surrounding object or type.
      totalScreens: screenConfigs.length,
      // Sets the isActive property in the surrounding object or type.
      isActive: true,
    // Closes the current block, expression, or collection.
    };
    // Branches on the condition to select the applicable behavior.
    if (theater) {
      // Adds the next value or expression to the surrounding configuration.
      theater = await db.theater.update({
        // Sets the where property in the surrounding object or type.
        where: { id: theater.id },
        // Sets the data property in the surrounding object or type.
        data: theaterData,
      // Closes the current block, expression, or collection.
      });
    // Adds the next value or expression to the surrounding configuration.
    } else {
      // Adds the next value or expression to the surrounding configuration.
      theater = await db.theater.create({
        // Sets the data property in the surrounding object or type.
        data: { ...theaterData, clientId },
      // Closes the current block, expression, or collection.
      });
    // Closes the current block, expression, or collection.
    }

    // Iterates through the selected items to process them.
    for (const [screenIndex, screenConfig] of screenConfigs.entries()) {
      // Initializes screen for the surrounding logic.
      const screen = await db.screen.upsert({
        // Sets the where property in the surrounding object or type.
        where: {
          // Sets the theaterId_name property in the surrounding object or type.
          theaterId_name: { theaterId: theater.id, name: screenConfig.name },
        // Closes the current block, expression, or collection.
        },
        // Sets the create property in the surrounding object or type.
        create: {
          // Sets the name property in the surrounding object or type.
          name: screenConfig.name,
          // Sets the totalSeats property in the surrounding object or type.
          totalSeats: screenConfig.totalSeats,
          // Sets the screenType property in the surrounding object or type.
          screenType: screenConfig.screenType,
          // Sets the theaterId property in the surrounding object or type.
          theaterId: theater.id,
        // Closes the current block, expression, or collection.
        },
        // Sets the update property in the surrounding object or type.
        update: {
          // Sets the totalSeats property in the surrounding object or type.
          totalSeats: screenConfig.totalSeats,
          // Sets the screenType property in the surrounding object or type.
          screenType: screenConfig.screenType,
        // Closes the current block, expression, or collection.
        },
      // Closes the current block, expression, or collection.
      });
      // Waits for the asynchronous operation to complete.
      await db.seat.createMany({
        // Sets the data property in the surrounding object or type.
        data: createSeats(
          // Adds the next value or expression to the surrounding configuration.
          screen.id,
          // Adds the next value or expression to the surrounding configuration.
          screenConfig.totalSeats,
          // Adds the next value or expression to the surrounding configuration.
          screenConfig.screenType,
        // Closes the current block, expression, or collection.
        ),
        // Sets the skipDuplicates property in the surrounding object or type.
        skipDuplicates: true,
      // Closes the current block, expression, or collection.
      });
      // Initializes seats for the surrounding logic.
      const seats = await db.seat.findMany({
        // Sets the where property in the surrounding object or type.
        where: { screenId: screen.id },
        // Sets the select property in the surrounding object or type.
        select: { id: true, seatType: true },
      // Closes the current block, expression, or collection.
      });
      // Branches on the condition to select the applicable behavior.
      if (seats.length < screenConfig.totalSeats) {
        // Raises an error to report the invalid or unexpected state.
        throw new Error(
          // Adds the next value or expression to the surrounding configuration.
          `${config.name} · ${screen.name} has an incomplete seat map.`,
        // Closes the current block, expression, or collection.
        );
      // Closes the current block, expression, or collection.
      }

      // Adds the next value or expression to the surrounding configuration.
      screens.push({
        // Sets the id property in the surrounding object or type.
        id: screen.id,
        // Adds the next value or expression to the surrounding configuration.
        theaterIndex,
        // Adds the next value or expression to the surrounding configuration.
        screenIndex,
        // Sets the basePrice property in the surrounding object or type.
        basePrice: screenConfig.basePrice,
      // Closes the current block, expression, or collection.
      });
      // Adds the next value or expression to the surrounding configuration.
      seatsByScreen.set(screen.id, seats);
    // Closes the current block, expression, or collection.
    }

    // Initializes totalScreens for the surrounding logic.
    const totalScreens = await db.screen.count({
      // Sets the where property in the surrounding object or type.
      where: { theaterId: theater.id },
    // Closes the current block, expression, or collection.
    });
    // Waits for the asynchronous operation to complete.
    await db.theater.update({
      // Sets the where property in the surrounding object or type.
      where: { id: theater.id },
      // Sets the data property in the surrounding object or type.
      data: { totalScreens },
    // Closes the current block, expression, or collection.
    });
  // Closes the current block, expression, or collection.
  }

  // Initializes movies for the surrounding logic.
  const movies = [];
  // Iterates through the selected items to process them.
  for (const film of films) {
    // Initializes language for the surrounding logic.
    const language =
      // Adds the next value or expression to the surrounding configuration.
      film.name === "Parasite"
        // Adds the next value or expression to the surrounding configuration.
        ? "Korean"
        // Adds the next value or expression to the surrounding configuration.
        : film.name === "Spirited Away"
          // Adds the next value or expression to the surrounding configuration.
          ? "Japanese"
          // Adds the next value or expression to the surrounding configuration.
          : "English";
    // Initializes data for the surrounding logic.
    const data = { ...film, language, releaseStatus: "RELEASED" as const };
    // Initializes existing for the surrounding logic.
    const existing = await db.movie.findFirst({
      // Sets the where property in the surrounding object or type.
      where: { name: film.name },
    // Closes the current block, expression, or collection.
    });
    // Initializes movie for the surrounding logic.
    const movie = existing
      // Adds the next value or expression to the surrounding configuration.
      ? await db.movie.update({ where: { id: existing.id }, data })
      // Adds the next value or expression to the surrounding configuration.
      : await db.movie.create({ data });
    // Adds the next value or expression to the surrounding configuration.
    movies.push(movie);

    // Iterates through the selected items to process them.
    for (const config of theaterConfigs) {
      // Initializes theater for the surrounding logic.
      const theater = await db.theater.findFirst({
        // Sets the where property in the surrounding object or type.
        where: { name: config.name, clientId },
        // Sets the select property in the surrounding object or type.
        select: { id: true },
      // Closes the current block, expression, or collection.
      });
      // Branches on the condition to select the applicable behavior.
      if (!theater) {
        // Raises an error to report the invalid or unexpected state.
        throw new Error(`Could not find seeded cinema "${config.name}".`);
      // Closes the current block, expression, or collection.
      }
      // Waits for the asynchronous operation to complete.
      await db.theaterMovie.upsert({
        // Sets the where property in the surrounding object or type.
        where: {
          // Sets the theaterId_movieId property in the surrounding object or type.
          theaterId_movieId: { theaterId: theater.id, movieId: movie.id },
        // Closes the current block, expression, or collection.
        },
        // Sets the create property in the surrounding object or type.
        create: { theaterId: theater.id, movieId: movie.id },
        // Sets the update property in the surrounding object or type.
        update: {},
      // Closes the current block, expression, or collection.
      });
    // Closes the current block, expression, or collection.
    }
  // Closes the current block, expression, or collection.
  }

  // Initializes now for the surrounding logic.
  const now = new Date();
  // Initializes movieIds for the surrounding logic.
  const movieIds = movies.map(({ id }) => id);
  // Initializes screenIds for the surrounding logic.
  const screenIds = screens.map(({ id }) => id);
  // Initializes removed for the surrounding logic.
  const removed = await db.showtime.deleteMany({
    // Sets the where property in the surrounding object or type.
    where: {
      // Sets the screenId property in the surrounding object or type.
      screenId: { in: screenIds },
      // Sets the movieId property in the surrounding object or type.
      movieId: { in: movieIds },
      // Sets the startTime property in the surrounding object or type.
      startTime: { gte: now },
      // Sets the bookings property in the surrounding object or type.
      bookings: { none: {} },
    // Closes the current block, expression, or collection.
    },
  // Closes the current block, expression, or collection.
  });

  // Initializes startDate for the surrounding logic.
  const startDate = getIndiaDateParts(now);
  // Initializes windowEnd for the surrounding logic.
  const windowEnd = indiaShowtimeDate(
    // Adds the next value or expression to the surrounding configuration.
    startDate.year,
    // Adds the next value or expression to the surrounding configuration.
    startDate.month - 1,
    // Adds the next value or expression to the surrounding configuration.
    startDate.day + scheduleDays,
    // Adds the next value or expression to the surrounding configuration.
    0,
    // Adds the next value or expression to the surrounding configuration.
    0,
  // Closes the current block, expression, or collection.
  );
  // Initializes existingShowtimes for the surrounding logic.
  const existingShowtimes = await db.showtime.findMany({
    // Sets the where property in the surrounding object or type.
    where: {
      // Sets the screenId property in the surrounding object or type.
      screenId: { in: screenIds },
      // Sets the startTime property in the surrounding object or type.
      startTime: { lt: windowEnd },
      // Sets the endTime property in the surrounding object or type.
      endTime: { gt: now },
    // Closes the current block, expression, or collection.
    },
    // Sets the select property in the surrounding object or type.
    select: { screenId: true, startTime: true, endTime: true },
  // Closes the current block, expression, or collection.
  });
  // Initializes reserved for the surrounding logic.
  const reserved = new Map<
    // Adds the next value or expression to the surrounding configuration.
    string,
    // Adds the next value or expression to the surrounding configuration.
    { startTime: Date; endTime: Date }[]
  // Adds the next value or expression to the surrounding configuration.
  >();
  // Iterates through the selected items to process them.
  for (const showtime of existingShowtimes) {
    // Initializes intervals for the surrounding logic.
    const intervals = reserved.get(showtime.screenId) ?? [];
    // Adds the next value or expression to the surrounding configuration.
    intervals.push(showtime);
    // Adds the next value or expression to the surrounding configuration.
    reserved.set(showtime.screenId, intervals);
  // Closes the current block, expression, or collection.
  }

  // Declares the type field or option in the current structure.
  type DemoSchedule = {
    // Sets the movieId property in the surrounding object or type.
    movieId: string;
    // Sets the screenId property in the surrounding object or type.
    screenId: string;
    // Sets the startTime property in the surrounding object or type.
    startTime: Date;
    // Sets the endTime property in the surrounding object or type.
    endTime: Date;
    // Sets the price property in the surrounding object or type.
    price: number;
  // Closes the current block, expression, or collection.
  };
  // Initializes schedulesByDay for the surrounding logic.
  const schedulesByDay = new Map<string, DemoSchedule[]>();
  // Initializes skippedOverlaps for the surrounding logic.
  let skippedOverlaps = 0;
  // Iterates through the selected items to process them.
  for (let dayIndex = 0; dayIndex < scheduleDays; dayIndex += 1) {
    // Initializes calendarDay for the surrounding logic.
    const calendarDay = new Date(
      // Adds the next value or expression to the surrounding configuration.
      Date.UTC(startDate.year, startDate.month - 1, startDate.day + dayIndex),
    // Closes the current block, expression, or collection.
    );
    // Initializes dateKey for the surrounding logic.
    const dateKey = calendarDay.toISOString().slice(0, 10);
    // Initializes dailySchedule for the surrounding logic.
    const dailySchedule: DemoSchedule[] = [];

    // Iterates through the selected items to process them.
    for (const screen of screens) {
      // Iterates through the selected items to process them.
      for (const [slotIndex, slot] of showtimeSlots.entries()) {
        // Initializes startTime for the surrounding logic.
        const startTime = indiaShowtimeDate(
          // Adds the next value or expression to the surrounding configuration.
          calendarDay.getUTCFullYear(),
          // Adds the next value or expression to the surrounding configuration.
          calendarDay.getUTCMonth(),
          // Adds the next value or expression to the surrounding configuration.
          calendarDay.getUTCDate(),
          // Adds the next value or expression to the surrounding configuration.
          slot.hour,
          // Adds the next value or expression to the surrounding configuration.
          slot.minute,
        // Closes the current block, expression, or collection.
        );
        // Branches on the condition to select the applicable behavior.
        if (startTime <= now) continue;

        // Initializes movie for the surrounding logic.
        const movie =
          // Adds the next value or expression to the surrounding configuration.
          movies[
            // Adds the next value or expression to the surrounding configuration.
            (dayIndex * showtimeSlots.length +
              // Adds the next value or expression to the surrounding configuration.
              slotIndex +
              // Adds the next value or expression to the surrounding configuration.
              screen.theaterIndex +
              // Adds the next value or expression to the surrounding configuration.
              screen.screenIndex) %
              // Adds the next value or expression to the surrounding configuration.
              movies.length
          // Adds the next value or expression to the surrounding configuration.
          ]!;
        // Initializes endTime for the surrounding logic.
        const endTime = new Date(
          // Adds the next value or expression to the surrounding configuration.
          startTime.getTime() + (movie.durationMins ?? 150) * 60_000,
        // Closes the current block, expression, or collection.
        );
        // Initializes intervals for the surrounding logic.
        const intervals = reserved.get(screen.id) ?? [];
        // Branches on the condition to select the applicable behavior.
        if (
          // Adds the next value or expression to the surrounding configuration.
          intervals.some(
            // Adds the next value or expression to the surrounding configuration.
            (other) => other.startTime < endTime && other.endTime > startTime,
          // Closes the current block, expression, or collection.
          )
        // Adds the next value or expression to the surrounding configuration.
        ) {
          // Adds the next value or expression to the surrounding configuration.
          skippedOverlaps += 1;
          // Adds the next value or expression to the surrounding configuration.
          continue;
        // Closes the current block, expression, or collection.
        }

        // Initializes showtime for the surrounding logic.
        const showtime = {
          // Sets the movieId property in the surrounding object or type.
          movieId: movie.id,
          // Sets the screenId property in the surrounding object or type.
          screenId: screen.id,
          // Adds the next value or expression to the surrounding configuration.
          startTime,
          // Adds the next value or expression to the surrounding configuration.
          endTime,
          // Sets the price property in the surrounding object or type.
          price: screen.basePrice + (slotIndex >= 2 ? 40 : 0),
        // Closes the current block, expression, or collection.
        };
        // Adds the next value or expression to the surrounding configuration.
        dailySchedule.push(showtime);
        // Adds the next value or expression to the surrounding configuration.
        intervals.push({ startTime, endTime });
        // Adds the next value or expression to the surrounding configuration.
        reserved.set(screen.id, intervals);
      // Closes the current block, expression, or collection.
      }
    // Closes the current block, expression, or collection.
    }
    // Adds the next value or expression to the surrounding configuration.
    schedulesByDay.set(dateKey, dailySchedule);
  // Closes the current block, expression, or collection.
  }

  // Initializes showtimesCreated for the surrounding logic.
  let showtimesCreated = 0;
  // Initializes showtimeSeatsCreated for the surrounding logic.
  let showtimeSeatsCreated = 0;
  // Iterates through the selected items to process them.
  for (const [date, schedule] of schedulesByDay) {
    // Branches on the condition to select the applicable behavior.
    if (schedule.length === 0) continue;
    // Waits for the asynchronous operation to complete.
    await db.$transaction(async (tx) => {
      // Initializes created for the surrounding logic.
      const created = await tx.showtime.createManyAndReturn({
        // Sets the data property in the surrounding object or type.
        data: schedule,
        // Sets the select property in the surrounding object or type.
        select: { id: true, screenId: true, price: true },
      // Closes the current block, expression, or collection.
      });
      // Initializes inventory for the surrounding logic.
      const inventory = created.flatMap((showtime) =>
        // Adds the next value or expression to the surrounding configuration.
        (seatsByScreen.get(showtime.screenId) ?? []).map((seat) => ({
          // Sets the showtimeId property in the surrounding object or type.
          showtimeId: showtime.id,
          // Sets the seatId property in the surrounding object or type.
          seatId: seat.id,
          // Sets the price property in the surrounding object or type.
          price:
            // Adds the next value or expression to the surrounding configuration.
            Math.round(
              // Adds the next value or expression to the surrounding configuration.
              showtime.price *
                // Adds the next value or expression to the surrounding configuration.
                (seatPriceMultiplier[seat.seatType] ?? 1) *
                // Adds the next value or expression to the surrounding configuration.
                100,
            // Adds the next value or expression to the surrounding configuration.
            ) / 100,
        // Closes the current block, expression, or collection.
        })),
      // Closes the current block, expression, or collection.
      );
      // Waits for the asynchronous operation to complete.
      await tx.showtimeSeat.createMany({ data: inventory });
      // Adds the next value or expression to the surrounding configuration.
      showtimeSeatsCreated += inventory.length;
      // Adds the next value or expression to the surrounding configuration.
      showtimesCreated += created.length;
    // Closes the current block, expression, or collection.
    });
    // Reports the result or diagnostic to the console.
    console.log(`Created ${schedule.length} showtimes for ${date}.`);
  // Closes the current block, expression, or collection.
  }

  // Returns the computed value from the current function.
  return {
    // Sets the theaters property in the surrounding object or type.
    theaters: theaterConfigs.length,
    // Sets the screens property in the surrounding object or type.
    screens: screens.length,
    // Sets the movies property in the surrounding object or type.
    movies: movies.length,
    // Adds the next value or expression to the surrounding configuration.
    showtimesCreated,
    // Adds the next value or expression to the surrounding configuration.
    showtimeSeatsCreated,
    // Sets the unbookedShowtimesRemoved property in the surrounding object or type.
    unbookedShowtimesRemoved: removed.count,
    // Adds the next value or expression to the surrounding configuration.
    skippedOverlaps,
  // Closes the current block, expression, or collection.
  };
// Closes the current block, expression, or collection.
}

// Adds the next value or expression to the surrounding configuration.
async function main() {
  // Initializes partner for the surrounding logic.
  let partner = await db.user.findUnique({
    // Sets the where property in the surrounding object or type.
    where: { email: partnerEmail },
    // Sets the include property in the surrounding object or type.
    include: { ClientProfile: true },
  // Closes the current block, expression, or collection.
  });
  // Initializes temporaryPassword for the surrounding logic.
  let temporaryPassword: string | undefined;

  // Branches on the condition to select the applicable behavior.
  if (!partner) {
    // Adds the next value or expression to the surrounding configuration.
    temporaryPassword = randomBytes(24).toString("base64url");
    // Adds the next value or expression to the surrounding configuration.
    partner = await db.user.create({
      // Sets the data property in the surrounding object or type.
      data: {
        // Sets the email property in the surrounding object or type.
        email: partnerEmail,
        // Sets the name property in the surrounding object or type.
        name: "Demo Cinema Partner",
        // Sets the passwordHash property in the surrounding object or type.
        passwordHash: await bcrypt.hash(temporaryPassword, 12),
        // Sets the role property in the surrounding object or type.
        role: "CLIENT",
        // Sets the ClientProfile property in the surrounding object or type.
        ClientProfile: {
          // Sets the create property in the surrounding object or type.
          create: {
            // Sets the businessName property in the surrounding object or type.
            businessName: partnerName,
            // Sets the status property in the surrounding object or type.
            status: "APPROVED",
            // Sets the approvedAt property in the surrounding object or type.
            approvedAt: new Date(),
          // Closes the current block, expression, or collection.
          },
        // Closes the current block, expression, or collection.
        },
      // Closes the current block, expression, or collection.
      },
      // Sets the include property in the surrounding object or type.
      include: { ClientProfile: true },
    // Closes the current block, expression, or collection.
    });
    // Reports the result or diagnostic to the console.
    console.log(
      // Adds the next value or expression to the surrounding configuration.
      `Temporary partner password (${partnerEmail}): ${temporaryPassword}`,
    // Closes the current block, expression, or collection.
    );
  // Branches on the condition to select the applicable behavior.
  } else if (partner.role !== "CLIENT") {
    // Raises an error to report the invalid or unexpected state.
    throw new Error(
      // Adds the next value or expression to the surrounding configuration.
      `${partnerEmail} already exists but is not a client account.`,
    // Closes the current block, expression, or collection.
    );
  // Closes the current block, expression, or collection.
  }

  // Initializes client for the surrounding logic.
  let client = partner.ClientProfile;
  // Branches on the condition to select the applicable behavior.
  if (!client) {
    // Adds the next value or expression to the surrounding configuration.
    client = await db.client.create({
      // Sets the data property in the surrounding object or type.
      data: {
        // Sets the userId property in the surrounding object or type.
        userId: partner.id,
        // Sets the businessName property in the surrounding object or type.
        businessName: partnerName,
        // Sets the status property in the surrounding object or type.
        status: "APPROVED",
        // Sets the approvedAt property in the surrounding object or type.
        approvedAt: new Date(),
      // Closes the current block, expression, or collection.
      },
    // Closes the current block, expression, or collection.
    });
  // Closes the current block, expression, or collection.
  }

  // Reports the result or diagnostic to the console.
  console.log(JSON.stringify(await seedDemoCinema(client.id), null, 2));
// Closes the current block, expression, or collection.
}

// Branches on the condition to select the applicable behavior.
if (import.meta.main) {
  // Adds the next value or expression to the surrounding configuration.
  main()
    // Handles the asynchronous result or cleanup for this operation.
    .catch((error) => {
      // Reports the result or diagnostic to the console.
      console.error("Demo cinema seed failed:", error);
      // Adds the next value or expression to the surrounding configuration.
      process.exitCode = 1;
    // Closes the current block, expression, or collection.
    })
    // Handles the asynchronous result or cleanup for this operation.
    .finally(() => db.$disconnect());
// Closes the current block, expression, or collection.
}
