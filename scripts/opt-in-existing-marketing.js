// One-time: opt all existing users into marketing emails. Run: node scripts/opt-in-existing-marketing.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const result = await prisma.user.updateMany({
    where: { marketingEmails: false },
    data: { marketingEmails: true },
  });
  console.log(`Opted in ${result.count} user(s) to marketing emails.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
