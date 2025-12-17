/**
 * Blog Posts API
 * GET /api/internal/blog - List blog posts
 * POST /api/internal/blog - Create a new blog post
 */
import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { published, category, featured, limit } = req.query;
      
      // Build where clause
      const where = {};
      
      // Check if admin - admins see all, public sees only published
      const auth = await verifyAdminAuth(req, res);
      const isAdmin = auth.isAdmin;
      
      if (!isAdmin) {
        // Not admin - only show published posts
        where.published = true;
      }
      
      if (published !== undefined && isAdmin) {
        where.published = published === 'true';
      }
      
      if (category && category !== 'all') {
        where.category = category;
      }
      
      if (featured === 'true') {
        where.featured = true;
      }

      const posts = await db.blogPost.findMany({
        where,
        orderBy: [
          { featured: 'desc' },
          { publishedAt: 'desc' },
          { createdAt: 'desc' },
        ],
        include: {
          author: {
            select: {
              id: true,
              name: true,
              handle: true,
              image: true,
            },
          },
        },
        take: limit ? parseInt(limit) : undefined,
      });

      return res.status(200).json(posts);
    } catch (error) {
      console.error('Error fetching blog posts:', error);
      return res.status(500).json({ error: 'Failed to fetch blog posts' });
    }
  }

  if (req.method === 'POST') {
    try {
      const auth = await verifyAdminAuth(req, res);
      if (!auth.isAdmin) {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const userId = auth.session.user.id;

      const {
        title,
        slug,
        excerpt,
        content,
        coverImage,
        category,
        tags,
        published,
        featured,
      } = req.body;

      // Validate required fields
      if (!title || !slug || !excerpt || !content) {
        return res.status(400).json({ error: 'Title, slug, excerpt, and content are required' });
      }

      // Validate slug format
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        return res.status(400).json({ error: 'Slug must be lowercase with hyphens only' });
      }

      // Check if slug is unique
      const existingPost = await db.blogPost.findUnique({
        where: { slug },
      });

      if (existingPost) {
        return res.status(400).json({ error: 'A post with this slug already exists' });
      }

      const post = await db.blogPost.create({
        data: {
          title,
          slug,
          excerpt,
          content,
          coverImage: coverImage || null,
          category: category || 'general',
          tags: tags ? JSON.stringify(tags) : null,
          published: published || false,
          featured: featured || false,
          publishedAt: published ? new Date() : null,
          authorId: userId,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              handle: true,
              image: true,
            },
          },
        },
      });

      return res.status(201).json(post);
    } catch (error) {
      console.error('Error creating blog post:', error);
      return res.status(500).json({ error: 'Failed to create blog post' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
