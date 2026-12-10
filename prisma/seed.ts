import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const day = (d: string) => new Date(`${d}T12:00:00.000Z`);

type SeedTour = {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  summary: string;
  description: string;
  heroImage: string;
  gallery: string[];
  durationDays: number;
  priceEgp: number;
  priceUsd: number;
  maxGroup: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  highlights: string[];
  inclusions: string[];
  itinerary: { day: number; title: string; description: string }[];
  departures: { date: string; status: string; seats: number }[];
  addOns: { name: string; description: string; priceEgp: number; priceUsd: number }[];
};

const islandAddOns = [
  {
    name: "Abu Simbel Day Trip",
    description:
      "Private early-morning drive to Ramesses II's twin temples, with an Egyptologist guide and breakfast box.",
    priceEgp: 2400,
    priceUsd: 48,
  },
  {
    name: "Nubian Home Dinner",
    description:
      "A home-cooked dinner with a Nubian family in their painted courtyard, with tea and music.",
    priceEgp: 1500,
    priceUsd: 30,
  },
  {
    name: "Private Photographer",
    description:
      "A local photographer follows your journey for a morning and sends a curated gallery.",
    priceEgp: 3600,
    priceUsd: 72,
  },
];

const tours: SeedTour[] = [
  {
    slug: "philae-nubia-high-dam",
    title: "Philae, Nubia & the High Dam",
    category: "aswan",
    tagline: "Three days among the temples and granite islands of Aswan.",
    summary:
      "A gentle introduction to Aswan: the temple of Isis at first light, the granite quarries, a sail to a Nubian island and the modern wonder of the High Dam.",
    description:
      "Aswan is where Egypt slows down. We begin on Agilkia Island, watching the sun reach the columns of Philae before the day boats arrive. The afternoons belong to the water — a felucca sail past Elephantine, tea on a Nubian island, and the unfinished obelisk that still lies in its quarry. Your guide is Aswani, born here, and the itinerary bends to the river's mood.",
    heroImage: "/images/philae.jpg",
    gallery: ["/images/hero-nile.jpg", "/images/nubia.jpg", "/images/felucca.jpg"],
    durationDays: 3,
    priceEgp: 9850,
    priceUsd: 195,
    maxGroup: 12,
    rating: 4.9,
    reviewCount: 84,
    featured: true,
    highlights: [
      "Private sunrise entry to Philae Temple",
      "Felucca sail around Elephantine Island",
      "Granite quarry and unfinished obelisk",
      "High Dam and Lake Nasser panorama",
    ],
    inclusions: [
      "2 nights in a boutique Nubian-style guesthouse",
      "All breakfasts and two dinners",
      "Licensed Aswani Egyptologist guide",
      "Private air-conditioned transfers",
      "Temple entry tickets",
    ],
    itinerary: [
      {
        day: 1,
        title: "Arrival & the granite quarries",
        description:
          "Meet your guide at Aswan airport or station. Check in, walk the Corniche, then visit the unfinished obelisk and the Fatimid cemetery. Sunset tea on a rooftop and a Nubian dinner by the river.",
      },
      {
        day: 2,
        title: "Philae at first light",
        description:
          "Early boat to Agilkia Island for Philae before the crowds. Return for a slow lunch, then a felucca sail past Elephantine, the Agha Khan Mausoleum and the botanical island of Kitchener. Dinner at leisure.",
      },
      {
        day: 3,
        title: "High Dam & farewell",
        description:
          "Morning visit to the High Dam and the panorama over Lake Nasser, with a stop at the Nubian Museum. Transfer to the airport or hand over to your cruise.",
      },
    ],
    departures: [
      { date: "2027-01-12", status: "available", seats: 8 },
      { date: "2027-02-09", status: "limited", seats: 2 },
      { date: "2027-03-16", status: "soldout", seats: 0 },
    ],
    addOns: islandAddOns,
  },
  {
    slug: "aswan-sunset-felucca-village",
    title: "Aswan Sunset Sail & Nubian Village",
    category: "aswan",
    tagline: "Two unhurried days on the Nile, ending in a painted village.",
    summary:
      "Sail a traditional felucca at golden hour, sleep in a Nubian village and wake to the sound of the river. Our shortest and most loved escape.",
    description:
      "This is the Aswan we grew up with: bare feet on a wooden deck, a captain who reads the wind, and a thermos of karkade. On day one we sail south past the dunes to a Nubian village, where you stay in a family guesthouse with painted walls and a courtyard of bougainvillea. Day two is for Kitchener's Island, a slow breakfast and one last swim before you leave.",
    heroImage: "/images/felucca.jpg",
    gallery: ["/images/nubia.jpg", "/images/hero-nile.jpg", "/images/philae.jpg"],
    durationDays: 2,
    priceEgp: 7200,
    priceUsd: 145,
    maxGroup: 10,
    rating: 4.8,
    reviewCount: 61,
    featured: false,
    highlights: [
      "Private sunset felucca with captain",
      "Overnight in a Nubian family guesthouse",
      "Kitchener's Island botanical garden",
      "Village tea and henna evening",
    ],
    inclusions: [
      "1 night in a Nubian village guesthouse",
      "Breakfast and village dinner",
      "Private felucca and captain",
      "Local guide throughout",
    ],
    itinerary: [
      {
        day: 1,
        title: "Sail south to the village",
        description:
          "Board your felucca in the late afternoon. Sail past Elephantine and the sand dunes with tea and fresh fruit on board. Arrive at a Nubian village for a home-cooked dinner, henna and music in the courtyard.",
      },
      {
        day: 2,
        title: "Island morning",
        description:
          "Breakfast on the terrace, then cross to Kitchener's Island for a walk among the palms. Return for a final swim and transfer back to Aswan.",
      },
    ],
    departures: [
      { date: "2027-01-20", status: "limited", seats: 3 },
      { date: "2027-02-14", status: "available", seats: 10 },
      { date: "2027-04-03", status: "available", seats: 6 },
    ],
    addOns: islandAddOns.slice(1),
  },
  {
    slug: "nubian-colors-desert-tea",
    title: "Nubian Colors: Villages, Desert & Tea",
    category: "nubia",
    tagline: "Four days with the families who keep Nubia alive.",
    summary:
      "Live slowly in a painted Nubian village, cross the desert by 4x4 to a forgotten monastery, and learn the songs that travelled up the Nile.",
    description:
      "Nubia is not a stop on the way to Abu Simbel — it is the reason to come. You stay four nights in a village guesthouse run by the Kandi family, eat with them, cook with them and walk the palm gardens at dawn. One day we drive into the desert to the monastery of St Simeon and the tombs of the nobles; another we take a camel to a sand dune and watch the sun drop into the Sahara.",
    heroImage: "/images/nubia-desert.jpg",
    gallery: ["/images/nubia.jpg", "/images/hero-nile.jpg", "/images/philae.jpg"],
    durationDays: 4,
    priceEgp: 14200,
    priceUsd: 285,
    maxGroup: 14,
    rating: 4.9,
    reviewCount: 97,
    featured: true,
    highlights: [
      "Four nights with a Nubian family",
      "Desert 4x4 to St Simeon's Monastery",
      "Nubian cooking and language class",
      "Camel ride to the sunset dunes",
    ],
    inclusions: [
      "4 nights in a village guesthouse",
      "All breakfasts, three dinners and one lunch",
      "Private 4x4 with driver",
      "Nubian host and English-speaking guide",
    ],
    itinerary: [
      {
        day: 1,
        title: "Welcome to the village",
        description:
          "Cross the Nile by boat to your village. Settle into your room, walk the palm gardens and share a welcome dinner of tagine and fresh bread.",
      },
      {
        day: 2,
        title: "Desert monasteries & nobles' tombs",
        description:
          "4x4 into the west bank desert to the monastery of St Simeon and the painted tombs of the nobles. Lunch in the shade, then back for tea on the roof.",
      },
      {
        day: 3,
        title: "Cooking, language, dunes",
        description:
          "Morning cooking class with the family. Afternoon camel ride to the dunes for sunset, with karkade and dates. Evening of Nubian songs and a language lesson.",
      },
      {
        day: 4,
        title: "Elephantine & farewell",
        description:
          "Slow breakfast, then a boat to Elephantine Island to see the ancient nilometer and the Aswan Museum. Transfer to the airport or your cruise.",
      },
    ],
    departures: [
      { date: "2027-01-26", status: "available", seats: 9 },
      { date: "2027-03-02", status: "limited", seats: 4 },
      { date: "2027-04-11", status: "available", seats: 7 },
    ],
    addOns: [
      {
        name: "Abu Simbel Day Trip",
        description:
          "Sunrise convoy to the great temples of Ramesses II and Nefertari, with a private guide and breakfast box.",
        priceEgp: 2400,
        priceUsd: 48,
      },
      {
        name: "Nubian Music Evening",
        description:
          "A private evening with village musicians, drumming, and a lesson in the Nubian language.",
        priceEgp: 1200,
        priceUsd: 24,
      },
    ],
  },
  {
    slug: "luxor-temples-valley-kings",
    title: "Luxor Temples & the Valley of the Kings",
    category: "luxor",
    tagline: "Three days in the world's greatest open-air museum.",
    summary:
      "Karnak at dawn, the Valley of the Kings before the heat, a hot-air balloon over the west bank and lunch in a local home.",
    description:
      "We take Luxor in the right order and at the right hours. Karnak before the tour buses, the Valley of the Kings as the gates open, then a long siesta when the sun is at its worst. An optional hot-air balloon lifts you over the Colossi of Memnon and the fields at first light. Our guide is a Luxor-born Egyptologist who can read the walls, not just recite them.",
    heroImage: "/images/luxor.jpg",
    gallery: ["/images/valley-kings.jpg", "/images/hero-nile.jpg", "/images/philae.jpg"],
    durationDays: 3,
    priceEgp: 16800,
    priceUsd: 335,
    maxGroup: 16,
    rating: 4.8,
    reviewCount: 112,
    featured: true,
    highlights: [
      "Private early entry to Karnak",
      "Valley of the Kings with an Egyptologist",
      "Optional sunrise hot-air balloon",
      "Lunch in a west bank family home",
    ],
    inclusions: [
      "2 nights in a boutique Nile-view hotel",
      "All breakfasts and one home lunch",
      "Licensed Egyptologist guide",
      "Private air-conditioned vehicle",
      "Site entry tickets",
    ],
    itinerary: [
      {
        day: 1,
        title: "Karnak & Luxor Temple",
        description:
          "Arrive and check in. Late-afternoon visit to Karnak's hypostyle hall as the light turns gold, then walk the avenue of sphinxes to Luxor Temple after dark.",
      },
      {
        day: 2,
        title: "West bank: kings and queens",
        description:
          "Early crossing to the Valley of the Kings, then Deir el-Bahari and the Colossi of Memnon. Lunch in a village home, siesta, and an evening felucca on the Nile.",
      },
      {
        day: 3,
        title: "Balloon & farewell",
        description:
          "Optional sunrise balloon flight over the west bank. Later, the Luxor Museum and a last coffee on the Corniche before your transfer.",
      },
    ],
    departures: [
      { date: "2027-01-15", status: "soldout", seats: 0 },
      { date: "2027-02-22", status: "available", seats: 11 },
      { date: "2027-03-27", status: "limited", seats: 3 },
    ],
    addOns: [
      {
        name: "Hot Air Balloon at Sunrise",
        description:
          "A 45-minute flight over the west bank, with hotel pickup and a certificate.",
        priceEgp: 5200,
        priceUsd: 104,
      },
      {
        name: "Valley of the Queens",
        description:
          "Add Nefertari's tomb and the Valley of the Queens with a specialist guide.",
        priceEgp: 2900,
        priceUsd: 58,
      },
    ],
  },
  {
    slug: "dahabiya-aswan-to-esna",
    title: "Dahabiya Nile Cruise: Aswan to Esna",
    category: "dahabiya",
    tagline: "Five days under sail, with no engine and no schedule but the wind.",
    summary:
      "A private lateen-sail dahabiya from Aswan to Esna: Kom Ombo at dusk, Edfu before breakfast, and nights moored beside village fields.",
    description:
      "A dahabiya is the old way to travel the Nile — two sails, a shallow draft and a crew of seven for twelve guests. There are no other boats at our moorings, because we tie up where the big cruisers cannot go. Days pass with coffee on deck, a walk through a cane field, a temple visited in the quiet hour. Evenings are lantern-lit dinners on the upper deck while the crew sings.",
    heroImage: "/images/dahabiya.jpg",
    gallery: ["/images/dahabiya-deck.jpg", "/images/hero-nile.jpg", "/images/philae.jpg"],
    durationDays: 5,
    priceEgp: 31500,
    priceUsd: 630,
    maxGroup: 12,
    rating: 5.0,
    reviewCount: 56,
    featured: true,
    highlights: [
      "Private dahabiya with full crew",
      "Kom Ombo at sunset",
      "Edfu temple before the crowds",
      "Village walks and cane-field picnics",
      "Candlelit dinners on deck",
    ],
    inclusions: [
      "4 nights in a private cabin with en-suite bathroom",
      "All meals on board, plus water, tea and coffee",
      "Egyptologist guide and full crew",
      "All temple tickets and mooring fees",
      "Transfers in Aswan and Esna",
    ],
    itinerary: [
      {
        day: 1,
        title: "Aswan boarding",
        description:
          "Board in the afternoon, meet the crew and sail north past the granite islands. Dinner on deck under the first stars.",
      },
      {
        day: 2,
        title: "Kom Ombo at golden hour",
        description:
          "A slow morning under sail. Moor at Kom Ombo and visit the double temple of Sobek and Horus as the sun drops. Dinner on board.",
      },
      {
        day: 3,
        title: "Edfu & the cane fields",
        description:
          "Early carriage ride to the temple of Horus at Edfu before the crowds. Afternoon walk through the cane fields to a village tea house.",
      },
      {
        day: 4,
        title: "The quiet Nile",
        description:
          "A full day of sailing with no fixed stops. Lunch on a sandbank, swim in the river, and a final dinner with the crew's music.",
      },
      {
        day: 5,
        title: "Esna & farewell",
        description:
          "Morning visit to the Greco-Roman temple of Esna, then transfer to Luxor airport or your hotel.",
      },
    ],
    departures: [
      { date: "2027-01-18", status: "limited", seats: 4 },
      { date: "2027-02-15", status: "available", seats: 8 },
      { date: "2027-03-22", status: "soldout", seats: 0 },
    ],
    addOns: [
      {
        name: "Abu Simbel Pre-Cruise",
        description:
          "Arrive a day early for a private sunrise trip to Abu Simbel before boarding.",
        priceEgp: 2900,
        priceUsd: 58,
      },
      {
        name: "Deck Dining for Two",
        description:
          "A private candlelit dinner on the bow with a five-course menu and live oud.",
        priceEgp: 4200,
        priceUsd: 84,
      },
    ],
  },
  {
    slug: "private-dahabiya-retreat",
    title: "Private Dahabiya Sailing Retreat",
    category: "dahabiya",
    tagline: "Seven days, one boat, your own crew — the Nile as a private villa.",
    summary:
      "Charter our eight-guest dahabiya for a week of slow sailing between Aswan and Luxor, with yoga at dawn, private temple hours and a chef who shops at the morning market.",
    description:
      "This is the journey we build for families and friends: the whole boat, a flexible route and a chef who asks what you want to eat. Mornings begin with coffee and yoga on the roof; afternoons are for swimming, reading and short village walks. We time the temples for the quiet hours and moor overnight where the stars are brightest.",
    heroImage: "/images/dahabiya-deck.jpg",
    gallery: ["/images/dahabiya.jpg", "/images/hero-nile.jpg", "/images/valley-kings.jpg"],
    durationDays: 7,
    priceEgp: 52000,
    priceUsd: 1050,
    maxGroup: 8,
    rating: 5.0,
    reviewCount: 33,
    featured: false,
    highlights: [
      "Full private charter for up to 8 guests",
      "Flexible route between Aswan and Luxor",
      "Dawn yoga and breakfast on the roof",
      "Private chef and market shopping",
      "Temple visits timed for quiet hours",
    ],
    inclusions: [
      "6 nights in a private cabin with en-suite bathroom",
      "All meals, prepared by your private chef",
      "Egyptologist guide and full crew",
      "All site tickets and transfers",
      "Dawn yoga sessions on deck",
    ],
    itinerary: [
      {
        day: 1,
        title: "Board in Aswan",
        description:
          "Settle into your cabin, meet the crew, and sail north at sunset. Welcome dinner on the upper deck.",
      },
      {
        day: 2,
        title: "Aswan islands",
        description:
          "Sunrise yoga, then Philae and the Nubian Museum with your guide. Afternoon swim and tea on the sandbank.",
      },
      {
        day: 3,
        title: "Kom Ombo",
        description:
          "Sail through the morning. Sunset visit to Kom Ombo, followed by a chef's tasting dinner on board.",
      },
      {
        day: 4,
        title: "Edfu & the fields",
        description:
          "Early temple visit, then a walk to a village market. Cooking demonstration in the afternoon.",
      },
      {
        day: 5,
        title: "Open river",
        description:
          "A full sailing day with no stops. Picnic lunch on deck, reading, swimming, and a lantern-lit dinner.",
      },
      {
        day: 6,
        title: "Esna & Luxor",
        description:
          "Visit Esna temple, then continue to Luxor. Evening walk along the Corniche and dinner ashore.",
      },
      {
        day: 7,
        title: "Farewell",
        description:
          "Slow breakfast on deck and a final swim. Transfer to Luxor airport or your hotel.",
      },
    ],
    departures: [
      { date: "2027-02-02", status: "available", seats: 8 },
      { date: "2027-03-09", status: "limited", seats: 2 },
      { date: "2027-04-20", status: "available", seats: 6 },
    ],
    addOns: [
      {
        name: "Hot Air Balloon at Sunrise",
        description: "A private balloon flight over Luxor's west bank on your final morning.",
        priceEgp: 5200,
        priceUsd: 104,
      },
      {
        name: "Onboard Spa Evening",
        description: "A visiting therapist offers massages and a rose-and-salt foot ritual on deck.",
        priceEgp: 2600,
        priceUsd: 52,
      },
    ],
  },
];

const reviews = [
  {
    name: "Marta & Jon",
    country: "Barcelona, Spain",
    quote:
      "Our dahabiya felt like a friend's boat, not a tour. Hassan knew every farmer on the bank. We cried at the last breakfast.",
    rating: 5,
    tourTitle: "Dahabiya Nile Cruise: Aswan to Esna",
  },
  {
    name: "The Okafor Family",
    country: "London, UK",
    quote:
      "Travel with Horus got us into Philae before anyone else. My daughter still talks about the Nubian cooking class.",
    rating: 5,
    tourTitle: "Philae, Nubia & the High Dam",
  },
  {
    name: "Kenji Watanabe",
    country: "Kyoto, Japan",
    quote:
      "Perfectly paced. No rushing, no crowds at the Valley of the Kings, and a guide who truly loves the subject.",
    rating: 5,
    tourTitle: "Luxor Temples & the Valley of the Kings",
  },
  {
    name: "Amélie Rousseau",
    country: "Lyon, France",
    quote:
      "Four nights with a Nubian family changed how I travel. Warm, honest and beautifully organised from the first message.",
    rating: 5,
    tourTitle: "Nubian Colors: Villages, Desert & Tea",
  },
  {
    name: "Daniel & Priya",
    country: "Toronto, Canada",
    quote:
      "The felucca sunset was the highlight of three weeks in Egypt. Horus's team answered every WhatsApp within minutes.",
    rating: 5,
    tourTitle: "Aswan Sunset Sail & Nubian Village",
  },
  {
    name: "Sofia Lindberg",
    country: "Stockholm, Sweden",
    quote:
      "Small details everywhere: cold water in the van, a vegetarian menu without asking, the quietest corners of Karnak.",
    rating: 5,
    tourTitle: "Private Dahabiya Sailing Retreat",
  },
];

async function main() {
  await prisma.booking.deleteMany();
  await prisma.addOn.deleteMany();
  await prisma.departure.deleteMany();
  await prisma.tour.deleteMany();
  await prisma.review.deleteMany();

  for (const tour of tours) {
    const { departures, addOns, gallery, highlights, inclusions, itinerary, ...rest } = tour;
    await prisma.tour.create({
      data: {
        ...rest,
        gallery: JSON.stringify(gallery),
        highlights: JSON.stringify(highlights),
        inclusions: JSON.stringify(inclusions),
        itinerary: JSON.stringify(itinerary),
        departures: {
          create: departures.map((d) => ({
            date: day(d.date),
            status: d.status,
            seats: d.seats,
          })),
        },
        addOns: { create: addOns },
      },
    });
  }

  await prisma.review.createMany({ data: reviews });

  console.log(
    `Seeded ${tours.length} tours, ${tours.reduce((n, t) => n + t.departures.length, 0)} departures and ${reviews.length} reviews.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
