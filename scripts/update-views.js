const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'sqlserver://vibez.database.windows.net:1433;database=Vibez;user=vibezServer;password=vaMmfC0zF98ciMb;encrypt=true;trustServerCertificate=false;loginTimeout=30',
    },
  },
});

async function updateViews() {
  const VIEWS_TO_ADD = 24234;
  const HANDLE = 'ilyaugust';

  try {
    console.log(`Starting view count update for @${HANDLE}...`);

    // First get the current user and their view count
    const user = await prisma.user.findUnique({
      where: { handle: HANDLE },
      select: { id: true, totalViews: true },
    });

    if (!user) {
      console.error('User not found!');
      return;
    }

    console.log(`Current views: ${user.totalViews}`);

    // Update the view count
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        totalViews: user.totalViews + VIEWS_TO_ADD,
      },
      select: { totalViews: true },
    });

    console.log(`Success! Views updated.`);
    console.log(`New total views: ${updatedUser.totalViews}`);
  } catch (error) {
    console.error('Error updating views:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateViews().catch(console.error);
