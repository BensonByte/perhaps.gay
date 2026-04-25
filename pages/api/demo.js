import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    // Return a static demo profile
    const demoProfile = {
      id: 'demo',
      name: 'Demo Profile',
      username: 'demo_user',
      bio: 'Welcome to vibez.lol! This is a demo profile showcasing all the amazing features you can use to create your own link-in-bio page. 🚀',
      image: '/demo-avatar.png',
      handle: 'demo',
      isAdultContent: false,
      isVerified: true,
      isCompany: true,
      companyName: 'vibez.lol Demo',
      themePalette: {
        name: 'Ocean',
        palette: ['#EFF6FF', '#DBEAFE', '#1E40AF', '#3B82F6'],
      },
      buttonStyle: 'rounded-xl',
      linksLocation: 'top',
      totalViews: 1234,
      createdAt: new Date(),
      updatedAt: new Date(),
      links: [
        {
          id: 'demo-1',
          title: '🌐 Official Website',
          url: 'https://vibez.lol',
          archived: false,
          order: 1,
          isSocial: false,
          isFeatured: true,
          clicks: 789,
        },
        {
          id: 'demo-2',
          title: '📱 Mobile App',
          url: 'https://vibez.lol/app',
          archived: false,
          order: 2,
          isSocial: false,
          isFeatured: true,
          clicks: 456,
        },
        {
          id: 'demo-3',
          title: '📖 Documentation',
          url: 'https://docs.vibez.lol',
          archived: false,
          order: 3,
          isSocial: false,
          isFeatured: false,
          clicks: 123,
        },
      ],
      announcements: [
        {
          id: 'demo-announcement',
          content:
            '🎉 Welcome to our demo profile! Explore all the features vibez.lol has to offer.',
          active: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      contactInfo: {
        email: 'demo@vibez.lol',
        phone: '+1 (555) 123-4567',
        location: 'San Francisco, CA',
        website: 'https://vibez.lol',
      },
      socialLinks: [
        {
          id: 'demo-social-1',
          platform: 'twitter',
          username: 'inactiveben',
          url: 'https://twitter.com/inactiveben',
        },
        {
          id: 'demo-social-2',
          platform: 'github',
          username: 'inactiveben',
          url: 'https://github.com/inactiveben',
        },
        {
          id: 'demo-social-3',
          platform: 'linkedin',
          username: 'inactiveben',
          url: 'https://linkedin.com/company/inactiveben',
        },
      ],
    };

    return res.status(200).json(demoProfile);
  } catch (error) {
   //  console.log(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
