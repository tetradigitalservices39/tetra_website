/** Fill Lead.lastReplyAt from the "Last reply: 15 Oct 2023" part of imported notes. Safe to re-run. */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const n = await prisma.$executeRawUnsafe(`
    UPDATE "Lead"
    SET "lastReplyAt" = (to_date(substring(note from 'Last reply: ([0-9]{1,2} [A-Za-z]{3} [0-9]{4})'), 'DD Mon YYYY') + interval '6 hours 30 minutes')
    WHERE "lastReplyAt" IS NULL AND note ~ 'Last reply: [0-9]{1,2} [A-Za-z]{3} [0-9]{4}'`);
  console.log(`lastReplyAt set on ${n} leads`);
}

main().finally(() => prisma.$disconnect());
