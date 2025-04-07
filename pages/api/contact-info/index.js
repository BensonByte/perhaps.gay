import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  try {
    const { currentUser } = await serverAuth(req, res);

    if (req.method === 'GET') {
      const user = await db.user.findUnique({
        where: {
          id: currentUser.id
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
          userId: currentUser.id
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
            userId: currentUser.id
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
            userId: currentUser.id,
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