import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const demoTours = [
  ["philae-nubia-high-dam", "Philae, Nubia & the High Dam"],
  ["aswan-sunset-felucca-village", "Aswan Sunset Sail & Nubian Village"],
  ["nubian-colors-desert-tea", "Nubian Colors: Villages, Desert & Tea"],
  ["luxor-temples-valley-kings", "Luxor Temples & the Valley of the Kings"],
  ["dahabiya-aswan-to-esna", "Dahabiya Nile Cruise: Aswan to Esna"],
  ["private-dahabiya-retreat", "Private Dahabiya Sailing Retreat"],
];

const tours = [
  {
    "slug": "classic-nile-cruise-aswan-to-luxor",
    "priceEgp": 18500,
    "priceUsd": 370,
    "title": "4-Day Classic Nile Cruise: Aswan to Luxor",
    "category": "nile-cruise",
    "heroImage": "/images/hero-nile.jpg",
    "description": "A four-day, three-night Nile cruise from Aswan to Luxor.",
    "itinerary": [
      {
        "day": 1,
        "title": "Arrival & The Wonders of Aswan",
        "description": "Arrival and check-in aboard the Nile cruise, High Dam, Unfinished Obelisk, Philae Temple, tranquil felucca trip on the Nile, lunch aboard, evening stroll through the Aswan souq and bazaars, overnight in Aswan."
      },
      {
        "day": 2,
        "title": "Twin Temples of Kom Ombo & Sunset Sail",
        "description": "Breakfast aboard, optional morning excursion to Abu Simbel, optional Nubian Village visit, optional Botanical Garden visit, lunch aboard, sail to Kom Ombo, guided visit to Kom Ombo Temple, dinner aboard, sail onward to Edfu."
      },
      {
        "day": 3,
        "title": "Edfu by Horse Carriage & The Esna Lock",
        "description": "Early visit to Edfu Temple by traditional horse carriage, breakfast aboard, experience sailing through the Esna Lock, scenic afternoon sail to Luxor, sunset visit to Luxor Temple, dinner and overnight in Luxor."
      },
      {
        "day": 4,
        "title": "A Glimpse of Ancient Luxor & Departure",
        "description": "Optional sunrise hot air balloon over the West Bank, breakfast aboard, Valley of the Kings, Temple of Hatshepsut, Colossi of Memnon, Karnak Temple Complex, end of cruise and departure transfer."
      }
    ],
    "addOns": [
      "Abu Simbel Temple Excursion",
      "Nubian Village Cultural Visit",
      "Aswan Botanical Garden Boat Trip",
      "Sunrise Hot Air Balloon over Luxor"
    ]
  },
  {
    "slug": "private-dahabia-aswan-to-luxor",
    "priceEgp": 26000,
    "priceUsd": 520,
    "title": "4-Day Private Dahabia Sail: Aswan to Luxor",
    "category": "dahabia",
    "heroImage": "/images/dahabiya.jpg",
    "description": "A four-day, three-night private voyage aboard a traditional dahabia.",
    "itinerary": [
      {
        "day": 1,
        "title": "Arrival & The Wonders of Aswan",
        "description": "Arrival and check-in aboard your traditional sailing dahabia, High Dam, Unfinished Obelisk, Philae Temple, tranquil felucca trip, freshly prepared lunch, evening visit to the Aswan souq and bazaars, overnight aboard in Aswan."
      },
      {
        "day": 2,
        "title": "Twin Temples of Kom Ombo & Slow River Sailing",
        "description": "Breakfast on deck, optional excursion to Abu Simbel, optional Nubian Village visit, optional Botanical Garden visit, lunch aboard, silent wind-powered dahabia sail to Kom Ombo, visit Kom Ombo Temple, candlelit dinner, sail onward to Edfu."
      },
      {
        "day": 3,
        "title": "Edfu by Horse Carriage & The Esna Lock",
        "description": "Visit Edfu Temple by horse carriage, breakfast aboard, experience gliding through the Esna Lock by dahabia, leisurely sail to Luxor, evening visit to Luxor Temple, dinner and overnight in Luxor."
      },
      {
        "day": 4,
        "title": "A Glimpse of Ancient Luxor & Departure",
        "description": "Optional sunrise hot air balloon flight, breakfast aboard, Valley of the Kings, Temple of Hatshepsut, Colossi of Memnon, Karnak Temple Complex, end of dahabia voyage and departure transfer."
      }
    ],
    "addOns": [
      "Abu Simbel Temple Excursion",
      "Nubian Village Cultural Visit",
      "Aswan Botanical Garden Boat Trip",
      "Sunrise Hot Air Balloon over Luxor"
    ]
  },
  {
    "slug": "soul-of-aswan-nubian-heritage",
    "priceEgp": 14500,
    "priceUsd": 290,
    "title": "4-Day Soul of Aswan & Nubian Heritage Immersion",
    "category": "aswan-nuba",
    "heroImage": "/images/nubia.jpg",
    "description": "A four-day, three-night journey through Aswan and Nubian heritage.",
    "itinerary": [
      {
        "day": 1,
        "title": "Aswan Arrival & Sacred Granite Monuments",
        "description": "Arrival and check-in at an authentic Nubian guesthouse or hotel, breakfast, High Dam, Unfinished Obelisk, Philae Temple, local lunch, evening shopping in the Aswan bazaars."
      },
      {
        "day": 2,
        "title": "Colors of Nubia & Evening Celebration",
        "description": "Breakfast, visit traditional Nubian houses and Nile crocodiles (Nubian village, Nubian souq, and living heritage), immerse in Nubian culture and traditions, shop for Nubian galabeya and festive accessories, lively Nubian celebration party, traditional dinner."
      },
      {
        "day": 3,
        "title": "Qubbet El Hawa Summit, Nile Kayaking & Sandboarding",
        "description": "Breakfast, morning felucca across the Nile to Abu Hawa (Qubbet El Hawa) mountain, hike to the highest panoramic viewpoint in Aswan for photos, scenic Nile sailboat ride, optional kayaking on the Nile River, visit Mafia Island, golden-dune sandboarding experience, dinner, free evening in Aswan."
      },
      {
        "day": 4,
        "title": "Dawn at Abu Simbel & Farewell",
        "description": "Breakfast, optional morning journey to Abu Simbel Temples, departure transfer."
      }
    ],
    "addOns": [
      "Kayaking on the Nile River",
      "Abu Simbel Temples Visit"
    ]
  },
  {
    "slug": "carrying-the-blue-lotus-along-the-nile",
    "priceEgp": 16000,
    "priceUsd": 320,
    "title": "Carrying the Blue Lotus Along the Nile",
    "category": "healing-journey",
    "heroImage": "/images/philae.jpg",
    "description": "A four-day, three-night island journey centered on Heissa and Nubian culture.",
    "itinerary": [
      {
        "day": 1,
        "title": "Arrival on Heissa Island & The Sacred Gate of Isis",
        "description": "Arrival and check-in at an island guesthouse on serene Heissa Island in Aswan, breakfast, Philae Temple, the sacred Gate of Isis, local bazaars, nourishing lunch, evening nightlife and stroll in the local souq."
      },
      {
        "day": 2,
        "title": "Live Like a Local on Heissa Island",
        "description": "Full-day island immersion experiencing authentic Nubian island culture, untouched Nile nature, and restorative moments at the Blue Lotus Ecolodge."
      },
      {
        "day": 3,
        "title": "Nubian Village Traditions & Celebration Night",
        "description": "Breakfast, visit traditional Nubian houses and Nile crocodiles (village, Nubian souq, and culture), learn about Nubian heritage, shop for Nubian galabeya accessories for the evening celebration, traditional Nubian party, dinner."
      },
      {
        "day": 4,
        "title": "Abu Simbel Sanctuary & Peaceful Checkout",
        "description": "Breakfast, optional visit to Abu Simbel Temple, peaceful island checkout and departure transfer."
      }
    ],
    "addOns": [
      "Abu Simbel Temple Excursion"
    ]
  }
];

const abuSimbel = { priceEgp: 4250, priceUsd: 85 };
const starterExtras: Record<string, { priceEgp: number; priceUsd: number }> = {
  "Abu Simbel Temple Excursion": abuSimbel,
  "Abu Simbel Temples Visit": abuSimbel,
  "Nubian Village Cultural Visit": { priceEgp: 1500, priceUsd: 30 },
  "Aswan Botanical Garden Boat Trip": { priceEgp: 1000, priceUsd: 20 },
  "Sunrise Hot Air Balloon over Luxor": { priceEgp: 5500, priceUsd: 110 },
  "Kayaking on the Nile River": { priceEgp: 1750, priceUsd: 35 },
};

export async function loadSignatureJourneys(reset = false) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.tour.count({ where: { archived: false } });
    if (existing && !reset) {
      return { seeded: false, tours: existing, message: "Database already has active tours. Nothing changed." };
    }

    if (reset) {
      await tx.tour.updateMany({
        where: { OR: demoTours.map(([slug, title]) => ({ slug, title })) },
        data: { archived: true },
      });
    }

    for (const { itinerary, addOns, ...tour } of tours) {
      const saved = await tx.tour.upsert({
        where: { slug: tour.slug },
        update: { archived: false },
        create: {
          ...tour,
          tagline: "4 days / 3 nights",
          summary: tour.description,
          durationDays: 4,
          maxGroup: 12,
          rating: 0,
          reviewCount: 0,
          featured: true,
          gallery: JSON.stringify([tour.heroImage]),
          highlights: "[]",
          inclusions: "[]",
          itinerary: JSON.stringify(itinerary),
          addOns: { create: addOns.map((name) => ({ name, description: "", ...starterExtras[name], perPerson: true })) },
        },
        select: { id: true },
      });
      // Backfill earlier zero-price seeds while retaining manager-set rates.
      await tx.tour.updateMany({
        where: { id: saved.id, priceEgp: 0, priceUsd: 0 },
        data: { priceEgp: tour.priceEgp, priceUsd: tour.priceUsd },
      });
      for (const name of addOns) {
        await tx.addOn.updateMany({
          where: { tourId: saved.id, name, perPerson: true, priceEgp: 0, priceUsd: 0 },
          data: starterExtras[name],
        });
      }
    }

    return { seeded: true, tours: tours.length, message: "Four signature journeys are ready with starter rates. Review or edit rates in Tours." };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
