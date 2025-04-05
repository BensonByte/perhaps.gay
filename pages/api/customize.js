import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  if (req.method !== 'PATCH') {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);
    const { buttonStyle, themePalette, backgroundImage } = req.body;

    // Validate imgur URL if provided
    if (
      backgroundImage &&
      !backgroundImage.match(
        /^https?:\/\/(?:i\.)?imgur\.com\/[a-zA-Z0-9]{7}\.[a-zA-Z]{3,4}$/
      )
    ) {
      return res
        .status(400)
        .json({
          error:
            'Invalid Imgur URL format. Please use a direct image link from Imgur.',
        });
    }

    const updatedCustomizations = await db.user.update({
      where: {
        id: currentUser.id,
      },
      data: {
        buttonStyle,
        themePalette,
        backgroundImage,
      },
    });

    return res.status(200).json(updatedCustomizations);
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}
