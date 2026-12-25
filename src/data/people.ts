import type { Person } from "@/types";

const TRACKED = "2026-12-23";

export const PEOPLE: Person[] = [
  {
    slug: "chris-burniske",
    name: "Chris Burniske",
    handle: "cburniske",
    identity: "Placeholder VC",
    bio: "Partner at Placeholder and former crypto lead at ARK Invest. Argued for Solana in public during the weeks after FTX failed.",
    image: "/people/chris-burniske.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "hal-finney",
    name: "Hal Finney",
    handle: "halfin",
    identity: "Cryptographer",
    bio: "Cryptographer and recipient of the first Bitcoin transaction. Estimated what a coin could be worth a week after the network started.",
    image: "/people/hal-finney.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "tim-draper",
    name: "Tim Draper",
    handle: "TimDraper",
    identity: "Venture investor",
    bio: "Founder of Draper Associates. Bought the Silk Road coins at auction in 2014 and has published Bitcoin targets ever since.",
    image: "/people/tim-draper.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "fred-ehrsam",
    name: "Fred Ehrsam",
    handle: "FEhrsam",
    identity: "Coinbase, Paradigm",
    bio: "Co-founder of Coinbase and Paradigm. Made the case for Ethereum when it was ten months old.",
    image: "/people/fred-ehrsam.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "arthur-hayes",
    name: "Arthur Hayes",
    handle: "CryptoHayes",
    identity: "BitMEX, Maelstrom",
    bio: "Co-founder of BitMEX and CIO of Maelstrom. Writes long macro essays that usually end in a number and a date.",
    image: "/people/arthur-hayes.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "tom-lee",
    name: "Tom Lee",
    handle: "fundstrat",
    identity: "Fundstrat",
    bio: "Head of research at Fundstrat. The first major Wall Street strategist to publish a formal Bitcoin valuation.",
    image: "/people/tom-lee.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "dan-morehead",
    name: "Dan Morehead",
    handle: "dan_pantera",
    identity: "Pantera Capital",
    bio: "Founder of Pantera Capital, which launched one of the first Bitcoin funds in 2013. Forecasts from halving cycles.",
    image: "/people/dan-morehead.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "geoff-kendrick",
    name: "Geoff Kendrick",
    handle: null,
    identity: "Standard Chartered",
    bio: "Leads digital assets research at Standard Chartered. Publishes dated year-end targets, which makes the record easy to check.",
    image: "/people/geoff-kendrick.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "michael-saylor",
    name: "Michael Saylor",
    handle: "saylor",
    identity: "Strategy",
    bio: "Executive chairman of Strategy, the largest corporate holder of Bitcoin. Dismissed it in public seven years before buying.",
    image: "/people/michael-saylor.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "ansem",
    name: "Ansem",
    handle: "blknoiz06",
    identity: "Trader",
    bio: "Pseudonymous trader closely associated with Solana’s 2023 recovery.",
    image: "/people/ansem.jpg",
    trackedSince: TRACKED,
    openClaims: [
      {
        claim: "Called Solana at around $8",
        finding:
          "Widely repeated, but no original post was found. Published accounts put the entry anywhere from $1 to $10 and none link to a dated source. It stays off the record until one is located.",
      },
    ],
  },
  {
    slug: "roger-ver",
    name: "Roger Ver",
    handle: "rogerkver",
    identity: "MemoryDealers",
    bio: "One of the earliest Bitcoin investors. Offered a public $10,000 wager on it in 2011, and nobody took the other side.",
    image: "/people/roger-ver.jpg",
    trackedSince: TRACKED,
  },
  {
    slug: "cathie-wood",
    name: "Cathie Wood",
    handle: "CathieDWood",
    identity: "ARK Invest",
    bio: "Founder and CEO of ARK Invest. Sets five-year Bitcoin targets and revises them in public.",
    image: "/people/cathie-wood.jpg",
    trackedSince: TRACKED,
  },
];

/** Pictures the people use themselves, or an event published. These are not freely licensed. */
export const PROFILE_PICTURES = [
  { name: "Chris Burniske", source: "@cburniske on X", url: "https://x.com/cburniske" },
  { name: "Hal Finney", source: "@halfin on X", url: "https://x.com/halfin" },
  { name: "Arthur Hayes", source: "@CryptoHayes on X", url: "https://x.com/CryptoHayes" },
  { name: "Tom Lee", source: "@fundstrat on X", url: "https://x.com/fundstrat" },
  { name: "Dan Morehead", source: "@dan_pantera on X", url: "https://x.com/dan_pantera" },
  { name: "Ansem", source: "@blknoiz06 on X", url: "https://x.com/blknoiz06" },
  { name: "Geoff Kendrick", source: "Digital Assets Week speaker page", url: "https://daweek.org/speaker/geoff-kendrick/" },
];

/** Portraits from Wikimedia Commons, cropped, and shown in greyscale. */
export const PORTRAIT_CREDITS = [
  { name: "Tim Draper", author: "Web Summit", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", url: "https://commons.wikimedia.org/wiki/File:2022_-_Centre_Stage_SAM_2688_(52476613519)_(cropped).jpg" },
  { name: "Fred Ehrsam", author: "Robyn Selman", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", url: "https://commons.wikimedia.org/wiki/File:F_Ehrsam.jpg" },
  { name: "Michael Saylor", author: "ReasonTV", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", url: "https://commons.wikimedia.org/wiki/File:Michael_Saylor_2022.png" },
  { name: "Roger Ver", author: "Roger Ver", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", url: "https://commons.wikimedia.org/wiki/File:Roger_Ver.jpg" },
  { name: "Cathie Wood", author: "Caroline Wood", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", url: "https://commons.wikimedia.org/wiki/File:Cathie_Wood_ARK_Invest_Photo.jpg" },
];
