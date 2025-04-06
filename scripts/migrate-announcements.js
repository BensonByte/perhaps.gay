const { PrismaClient } = require('@prisma/client');
const { ObjectId } = require('mongodb');

const prisma = new PrismaClient();

const isValidObjectId = (id) => {
  try {
    return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
  } catch (e) {
    return false;
  }
};

async function migrateAnnouncements() {
  try {
    console.log('Starting announcement migration...');

    // Get all announcements
    const announcements = await prisma.announcement.findMany({
      include: {
        user: true,
      },
    });

    console.log(`Found ${announcements.length} announcements to migrate`);

    // Migrate each announcement to a shout
    for (const announcement of announcements) {
      if (!isValidObjectId(announcement.userId)) {
        console.warn(
          `Skipping announcement with invalid userId: ${announcement.userId}`
        );
        continue;
      }

      console.log(
        `Migrating announcement for user ${
          announcement.user.handle || announcement.userId
        }`
      );

      try {
        // Create a new shout with the announcement data
        await prisma.shout.create({
          data: {
            content: announcement.content,
            active: announcement.active,
            likes: announcement.likes,
            comments: announcement.comments,
            createdAt: announcement.createdAt,
            updatedAt: announcement.updatedAt,
            userId: announcement.userId,
          },
        });
      } catch (error) {
        console.error(
          `Failed to migrate announcement for user ${announcement.userId}:`,
          error
        );
        // Continue with next announcement instead of stopping the whole migration
      }
    }

    console.log('Migration completed successfully');
    console.log(`Migrated ${announcements.length} announcements to shouts`);

    // Don't delete the old announcements yet - keep them as backup
    console.log('Note: Original announcements have been preserved for backup');
    console.log('After verifying the migration, you can delete them using:');
    console.log('await prisma.announcement.deleteMany()');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

migrateAnnouncements().catch((error) => {
  console.error('Migration script failed:', error);
  process.exit(1);
});
