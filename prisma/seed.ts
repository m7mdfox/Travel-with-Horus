import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { seedDatabaseIfEmpty } from "@/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  // Reset the local database so re-seeding is deterministic.
  await prisma.booking.deleteMany();
  await prisma.addOn.deleteMany();
  await prisma.departure.deleteMany();
  await prisma.tour.deleteMany();
  await prisma.review.deleteMany();
  await prisma.customInquiry.deleteMany();

  const result = await seedDatabaseIfEmpty();
  console.log(result.message);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
