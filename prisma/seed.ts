import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { loadSignatureJourneys } from "@/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  const result = await loadSignatureJourneys(process.argv.includes("--reset"));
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
