/**
 * Individual Blog Post API
 * GET /api/internal/blog/[id] - Get a single post (by id or slug)
 * PATCH /api/internal/blog/[id] - Update a post
 * DELETE /api/internal/blog/[id] - Delete a post
 */
import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';
import { deleteFileByUrl } from '@/lib/r2';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      // Try to find by ID first, then by slug
      let post = await db.blogPost.findUnique({
        where: { id },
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

      // If not found by ID, try slug
      if (!post) {
        post = await db.blogPost.findUnique({
          where: { slug: id },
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
      }

      if (!post) {
        return res.status(404).json({ error: 'Post not found' });
      }

      // Check if admin or if post is published
      const auth = await verifyAdminAuth(req, res);
      const isAdmin = auth.isAdmin;

      if (!post.published && !isAdmin) {
        return res.status(404).json({ error: 'Post not found' });
      }

      // Increment views for public views
      if (!isAdmin && post.published) {
        await db.blogPost.update({
          where: { id: post.id },
          data: { views: { increment: 1 } },
        });
      }

      return res.status(200).json(post);
    } catch (error) {
      console.error('Error fetching blog post:', error);
      return res.status(500).json({ error: 'Failed to fetch blog post' });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const auth = await verifyAdminAuth(req, res);
      if (!auth.isAdmin) {
        return res.status(403).json({ error: 'Admin access required' });
      }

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

      // Get existing post
      const existingPost = await db.blogPost.findUnique({
        where: { id },
      });

      if (!existingPost) {
        return res.status(404).json({ error: 'Post not found' });
      }

      // If slug is changing, check uniqueness
      if (slug && slug !== existingPost.slug) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
          return res.status(400).json({ error: 'Slug must be lowercase with hyphens only' });
        }

        const slugExists = await db.blogPost.findFirst({
          where: {
            slug,
            id: { not: id },
          },
        });

        if (slugExists) {
          return res.status(400).json({ error: 'A post with this slug already exists' });
        }
      }

      // Build update data
      const updateData = {};
      if (title !== undefined) updateData.title = title;
      if (slug !== undefined) updateData.slug = slug;
      if (excerpt !== undefined) updateData.excerpt = excerpt;
      if (content !== undefined) updateData.content = content;
      if (coverImage !== undefined) updateData.coverImage = coverImage;
      if (category !== undefined) updateData.category = category;
      if (tags !== undefined) updateData.tags = tags ? JSON.stringify(tags) : null;
      if (featured !== undefined) updateData.featured = featured;

      // Handle publishing
      if (published !== undefined) {
        updateData.published = published;
        if (published && !existingPost.publishedAt) {
          updateData.publishedAt = new Date();
        }
      }

      const post = await db.blogPost.update({
        where: { id },
        data: updateData,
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

      return res.status(200).json(post);
    } catch (error) {
      console.error('Error updating blog post:', error);
      return res.status(500).json({ error: 'Failed to update blog post' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const auth = await verifyAdminAuth(req, res);
      if (!auth.isAdmin) {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const post = await db.blogPost.findUnique({
        where: { id },
      });

      if (!post) {
        return res.status(404).json({ error: 'Post not found' });
      }

      // Delete cover image from R2 if exists
      if (post.coverImage) {
        try {
          await deleteFileByUrl(post.coverImage);
        } catch (e) {
          console.error('Failed to delete cover image:', e);
        }
      }

      await db.blogPost.delete({
        where: { id },
      });

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Error deleting blog post:', error);
      return res.status(500).json({ error: 'Failed to delete blog post' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
