const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function cleanupDuplicateShouts() {
  try {
    console.log('Starting duplicate shouts cleanup...');

    // Get all shouts
    const shouts = await prisma.shout.findMany({
      orderBy: {
        createdAt: 'asc', // Keep the oldest shouts
      },
    });

    console.log(`Found ${shouts.length} total shouts`);

    // Track unique combinations of userId and content
    const seen = new Set();
    const duplicateIds = [];

    // Find duplicates
    for (const shout of shouts) {
      const key = `${shout.userId}-${shout.content}`;
      if (seen.has(key)) {
        duplicateIds.push(shout.id);
      } else {
        seen.add(key);
      }
    }

    console.log(`Found ${duplicateIds.length} duplicate shouts`);

    if (duplicateIds.length > 0) {
      // Delete duplicates
      await prisma.shout.deleteMany({
        where: {
          id: {
            in: duplicateIds,
          },
        },
      });

      console.log('Successfully deleted duplicate shouts');
    } else {
      console.log('No duplicates found');
    }
  } catch (error) {
    console.error('Cleanup failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

cleanupDuplicateShouts().catch((error) => {
  console.error('Cleanup script failed:', error);
  process.exit(1);
});
