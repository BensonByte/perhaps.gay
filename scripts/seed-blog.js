/**
 * Seed a demo blog post
 * Run with: node scripts/seed-blog.js
 */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const demoPosts = [
  {
    slug: 'welcome-to-vibez-blog',
    title: 'Welcome to the Vibez Blog',
    excerpt: 'We\'re excited to launch our new blog! Here you\'ll find updates, tutorials, and insights about building your perfect link-in-bio page.',
    content: `# Welcome to Vibez! 👋

We're thrilled to launch our official blog. This is your go-to destination for everything Vibez – from product updates and feature announcements to tips, tricks, and best practices for making the most of your link-in-bio page.

## What to Expect

Our blog will cover a variety of topics:

### 🚀 Product Updates
Stay in the loop with the latest features, improvements, and changes to Vibez. We're constantly working to make your experience better.

### 📚 Tutorials & Guides
Step-by-step guides to help you customize your page, optimize for engagement, and stand out from the crowd.

### 💡 Tips & Best Practices
Learn from the pros! We'll share insights on how successful creators use Vibez to grow their audience.

### 🎨 Design Inspiration
Get inspired by beautiful profile designs and learn how to create your own stunning pages.

## Our Mission

At Vibez, we believe everyone deserves a beautiful, functional online presence. Whether you're a creator, entrepreneur, or just someone who wants to share links with friends – we've got you covered.

> "Your link-in-bio should be as unique as you are."

## Stay Connected

Don't miss a single update:

- **Subscribe** to our newsletter
- **Follow** us on social media
- **Check back** regularly for new posts

We're just getting started, and we can't wait to share this journey with you.

---

*Thanks for being part of the Vibez community!*

**- The Vibez Team**`,
    category: 'announcement',
    tags: JSON.stringify(['welcome', 'announcement', 'vibez']),
    published: true,
    featured: true,
    coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=630&fit=crop',
    views: 142,
  },
  {
    slug: 'customizing-your-profile-page',
    title: 'The Complete Guide to Customizing Your Profile',
    excerpt: 'Learn how to make your Vibez profile stand out with custom themes, fonts, button styles, and more. Your complete customization guide.',
    content: `# Customizing Your Vibez Profile

Your profile page is your digital identity. Let's make it shine! ✨

## Getting Started

Head over to your dashboard and click on **Customize** in the sidebar. You'll find all the customization options there.

## Themes

We offer a variety of themes to match your vibe:

| Theme | Best For |
|-------|----------|
| Light | Clean, minimal aesthetic |
| Dark | Modern, sleek look |
| Gradient | Bold, creative profiles |
| Custom | Complete control |

### Pro Tip
\`\`\`
PRO users can create custom themes with any colors!
\`\`\`

## Typography

Your fonts say a lot about you. We support:

1. **Heading Fonts** - For your name and section titles
2. **Body Fonts** - For descriptions and link text

Mix and match to create a unique look.

## Button Styles

Choose from several button shapes:

- **Rounded** - Soft, friendly feel
- **Square** - Professional, clean
- **Pill** - Modern, trendy
- **Outline** - Minimalist

## Background Options

- Solid colors
- Gradients  
- Custom images (PRO)
- Animated backgrounds (PRO)

## Best Practices

Here are some tips for a great profile:

1. **Keep it consistent** - Use complementary colors
2. **Readability first** - Make sure text is easy to read
3. **Less is more** - Don't overdo the decorations
4. **Mobile-friendly** - Always preview on mobile

## Need Inspiration?

Check out our [featured creators](/discover) for inspiration!

---

Have questions? [Contact our support team](/support).`,
    category: 'tutorial',
    tags: JSON.stringify(['tutorial', 'customization', 'design', 'themes']),
    published: true,
    featured: false,
    coverImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&h=630&fit=crop',
    views: 89,
  },
  {
    slug: 'introducing-pro-features',
    title: 'Introducing Vibez PRO: Unlock Your Full Potential',
    excerpt: 'Take your profile to the next level with Vibez PRO. Custom themes, analytics, priority support, and so much more.',
    content: `# Vibez PRO is Here! 🎉

We're excited to announce **Vibez PRO** – our premium tier designed for creators who want to take their online presence to the next level.

## What's Included

### 🎨 Advanced Customization

- **Custom Themes** - Create unlimited color schemes
- **Custom Backgrounds** - Upload images or GIFs
- **Premium Fonts** - Access our extended font library
- **Hide Branding** - Remove "Made with Vibez" footer

### 📊 Analytics Dashboard

Understand your audience better:

- **Page Views** - Track daily, weekly, monthly visits
- **Click Tracking** - See which links perform best
- **Location Data** - Know where your audience is
- **Device Breakdown** - Mobile vs Desktop insights

### ⚡ Priority Features

- **Priority Support** - Get help faster
- **Early Access** - Try new features first
- **Badge Display** - Show off your PRO status

## Pricing

PRO is available for just **$4.99/month** or **$49/year** (save 17%!).

## How to Upgrade

1. Go to your **Settings**
2. Click **Upgrade to PRO**
3. Complete payment
4. Enjoy your new features! 🚀

## FAQ

**Can I cancel anytime?**
Yes! No long-term commitment required.

**Do I keep my data if I downgrade?**
Absolutely. Your customizations are saved.

**Is there a free trial?**
We offer a 7-day money-back guarantee.

---

Ready to go PRO? [Upgrade now](/admin/settings)!`,
    category: 'product',
    tags: JSON.stringify(['pro', 'features', 'announcement', 'pricing']),
    published: true,
    featured: false,
    coverImage: 'https://images.unsplash.com/photo-1553484771-371a605b060b?w=1200&h=630&fit=crop',
    views: 234,
  },
];

async function main() {
  console.log('🌱 Seeding blog posts...\n');

  // Get the first admin user to be the author
  const adminUser = await prisma.user.findFirst({
    where: {
      OR: [
        { isStaff: true },
        { email: { contains: '@' } }
      ]
    },
    orderBy: { createdAt: 'asc' },
  });

  if (!adminUser) {
    console.error('❌ No user found to be the author. Please create a user first.');
    process.exit(1);
  }

  console.log(`📝 Using author: ${adminUser.name || adminUser.email} (${adminUser.id})\n`);

  for (const post of demoPosts) {
    // Check if post already exists
    const existing = await prisma.blogPost.findUnique({
      where: { slug: post.slug },
    });

    if (existing) {
      console.log(`⏭️  Skipping "${post.title}" (already exists)`);
      continue;
    }

    const created = await prisma.blogPost.create({
      data: {
        ...post,
        authorId: adminUser.id,
        publishedAt: new Date(),
      },
    });

    console.log(`✅ Created: "${created.title}"`);
  }

  console.log('\n🎉 Done! Visit /blog to see your posts.');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
