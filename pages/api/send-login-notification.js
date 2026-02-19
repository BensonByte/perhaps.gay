import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { loginNotificationEmail } from '@/lib/email-templates';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const internalKey = req.headers['x-internal-key'];
  if (internalKey !== process.env.INTERNAL_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { userId, provider, ip } = req.body;

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true, handle: true },
    });

    if (!user?.email) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Geo-locate the IP using ip-api.com (free, no key needed)
    let location = null;
    let lat = null;
    let lon = null;
    let country = null;

    if (ip && ip !== '127.0.0.1' && ip !== '::1') {
      try {
        const geoRes = await fetch(`http://ip-api.com/json/${ip}?fields=status,city,regionName,country,lat,lon`);
        const geo = await geoRes.json();
        if (geo.status === 'success') {
          location = [geo.city, geo.regionName, geo.country].filter(Boolean).join(', ');
          lat = geo.lat;
          lon = geo.lon;
          country = geo.country;
        }
      } catch (e) {
        console.error('Geo lookup failed:', e.message);
      }
    }

    // Parse user-agent from the forwarded header
    const ua = req.headers['x-forwarded-user-agent'] || req.headers['user-agent'] || '';
    const device = /Mobile|Android|iPhone/i.test(ua) ? 'Mobile' : /Tablet|iPad/i.test(ua) ? 'Tablet' : 'Desktop';
    const browser = extractBrowser(ua);

    const baseUrl = process.env.NEXTAUTH_URL || 'https://vibez.lol';
    const domain = new URL(baseUrl).hostname;

    const emailHtml = loginNotificationEmail({
      name: user.name || user.handle,
      provider,
      ip,
      location,
      device,
      browser,
      time: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/New_York' }),
      lat,
      lon,
      domain,
    });

    await sendEmail({
      to: user.email,
      subject: `New sign-in to your ${domain} account`,
      html: emailHtml,
      text: `New sign-in detected on your account from ${location || 'unknown location'} via ${provider}. If this wasn't you, secure your account immediately.`,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Login notification error:', error);
    return res.status(500).json({ error: 'Failed to send notification' });
  }
}

function extractBrowser(ua) {
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return 'Opera';
  if (/Firefox\//i.test(ua)) return 'Firefox';
  if (/Chrome\//i.test(ua)) return 'Chrome';
  if (/Safari\//i.test(ua)) return 'Safari';
  return 'Unknown';
}
