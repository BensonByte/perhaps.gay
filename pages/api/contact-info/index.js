/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/16/25 20:14:37 C0T
 */
import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  try {
    const { currentUser } = await serverAuth(req, res);

    // Support for collaborator editing
    const { targetUserId } = req.query;
    let effectiveUserId = currentUser.id;

    if (targetUserId && targetUserId !== currentUser.id) {
      // Check if user is a collaborator on the target page
      const collaboration = await db.collaborator.findUnique({
        where: {
          pageOwnerId_collaboratorId: {
            pageOwnerId: targetUserId,
            collaboratorId: currentUser.id,
          },
        },
      });

      if (!collaboration) {
        return res.status(403).json({ error: 'You are not a collaborator on this page' });
      }

      effectiveUserId = targetUserId;
    }

    if (req.method === 'GET') {
      const user = await db.user.findUnique({
        where: {
          id: effectiveUserId
        },
        select: {
          contactInfo: {
            select: {
              id: true,
              email: true,
              phone: true,
              location: true,
              website: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });

      return res.status(200).json(user?.contactInfo || {});
    }

    if (req.method === 'PATCH') {
      const { email, phone, location, website } = req.body;

      const existingContactInfo = await db.contactInfo.findUnique({
        where: {
          userId: effectiveUserId
        },
        select: {
          id: true,
          email: true,
          phone: true,
          location: true,
          website: true,
        },
      });

      if (existingContactInfo) {
        const updatedContactInfo = await db.contactInfo.update({
          where: {
            userId: effectiveUserId
          },
          data: {
            email: email !== undefined ? email : existingContactInfo.email,
            phone: phone !== undefined ? phone : existingContactInfo.phone,
            location: location !== undefined ? location : existingContactInfo.location,
            website: website !== undefined ? website : existingContactInfo.website,
            updatedAt: new Date(),
          },
          select: {
            id: true,
            email: true,
            phone: true,
            location: true,
            website: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        return res.status(200).json(updatedContactInfo);
      } else {
        const newContactInfo = await db.contactInfo.create({
          data: {
            userId: effectiveUserId,
            email,
            phone,
            location,
            website,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          select: {
            id: true,
            email: true,
            phone: true,
            location: true,
            website: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        return res.status(201).json(newContactInfo);
      }
    }

    return res.status(405).end();
  } catch (error) {
    console.error('Contact Info API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
} 