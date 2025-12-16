import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]';
import { db } from '@/lib/db';

const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const DISCORD_REDIRECT_URI = process.env.NEXTAUTH_URL + '/api/account/link/discord';

export default async function handler(req, res) {
  // Handle OAuth callback (Discord redirects here with code)
  if (req.query.code) {
    return handleCallback(req, res);
  }

  // Start OAuth flow
  if (req.method === 'GET') {
    return startOAuth(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Start the OAuth flow
async function startOAuth(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.id) {
    return res.redirect('/login?error=Please+login+first');
  }

  // Check if Discord is already linked
  const existingAccount = await db.account.findFirst({
    where: {
      userId: session.user.id,
      provider: 'discord',
    },
  });

  if (existingAccount) {
    return res.redirect('/admin/account?error=Discord+already+linked');
  }

  // Create state with user ID (for security, encode it)
  const state = Buffer.from(JSON.stringify({ 
    userId: session.user.id,
    timestamp: Date.now()
  })).toString('base64');

  // Redirect to Discord OAuth
  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    redirect_uri: DISCORD_REDIRECT_URI,
    response_type: 'code',
    scope: 'identify email',
    state: state,
  });

  return res.redirect(`https://discord.com/api/oauth2/authorize?${params}`);
}

// Handle the OAuth callback
async function handleCallback(req, res) {
  const { code, state, error } = req.query;

  if (error) {
    return res.redirect(`/admin/account?error=${encodeURIComponent(error)}`);
  }

  if (!code || !state) {
    return res.redirect('/admin/account?error=Missing+code+or+state');
  }

  // Decode and verify state
  let stateData;
  try {
    stateData = JSON.parse(Buffer.from(state, 'base64').toString());
    
    // Check if state is not too old (10 minutes)
    if (Date.now() - stateData.timestamp > 10 * 60 * 1000) {
      return res.redirect('/admin/account?error=Link+expired,+please+try+again');
    }
  } catch (e) {
    return res.redirect('/admin/account?error=Invalid+state');
  }

  const { userId } = stateData;

  // Verify user still exists
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) {
    return res.redirect('/admin/account?error=User+not+found');
  }

  // Exchange code for tokens
  let tokens;
  try {
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: DISCORD_CLIENT_ID,
        client_secret: DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: DISCORD_REDIRECT_URI,
      }),
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.text();
      console.error('Discord token error:', errorData);
      return res.redirect('/admin/account?error=Failed+to+get+Discord+tokens');
    }

    tokens = await tokenResponse.json();
  } catch (e) {
    console.error('Discord token exchange error:', e);
    return res.redirect('/admin/account?error=Failed+to+connect+to+Discord');
  }

  // Get Discord user info
  let discordUser;
  try {
    const userResponse = await fetch('https://discord.com/api/users/@me', {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
      },
    });

    if (!userResponse.ok) {
      return res.redirect('/admin/account?error=Failed+to+get+Discord+user+info');
    }

    discordUser = await userResponse.json();
  } catch (e) {
    console.error('Discord user fetch error:', e);
    return res.redirect('/admin/account?error=Failed+to+get+Discord+user+info');
  }

  // Check if this Discord account is already linked to another user
  const existingAccount = await db.account.findFirst({
    where: {
      provider: 'discord',
      providerAccountId: discordUser.id,
    },
  });

  if (existingAccount) {
    if (existingAccount.userId === userId) {
      return res.redirect('/admin/account?success=Discord+already+linked');
    }
    return res.redirect('/admin/account?error=This+Discord+account+is+linked+to+another+user');
  }

  // Link the account
  try {
    await db.account.create({
      data: {
        userId: userId,
        type: 'oauth',
        provider: 'discord',
        providerAccountId: discordUser.id,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token || null,
        expires_at: tokens.expires_in ? Math.floor(Date.now() / 1000) + tokens.expires_in : null,
        token_type: tokens.token_type || 'Bearer',
        scope: 'identify email',
      },
    });

    return res.redirect('/admin/account?success=Discord+linked+successfully');
  } catch (e) {
    console.error('Account link error:', e);
    return res.redirect('/admin/account?error=Failed+to+link+Discord+account');
  }
}
