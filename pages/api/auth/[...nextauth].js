/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:42:20 C9T
 */
// fixed 4/7/2025

import { PrismaAdapter } from '@next-auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import DiscordProvider from 'next-auth/providers/discord';
import EmailProvider from 'next-auth/providers/email';
import { db } from '@/lib/db';
import NextAuth from 'next-auth/next';
import { nanoid } from 'nanoid';
import { sendEmail, generateEmailTemplate, magicLinkEmail, welcomeEmail } from '@/lib/email';
import {
  logActivity,
  ACTIVITY_ACTIONS,
  ACTIVITY_CATEGORIES,
} from '@/lib/activity-logger';

// SMTP2GO configuration for NextAuth
const SMTP_CONFIG = {
  host: 'mail.smtp2go.com',
  port: 2525, // or 587 for TLS
  auth: {
    user: 'vibez.lol', // Your SMTP2GO username
    pass: process.env.SMTP2GO_API_KEY || 'api-9016A2B99B684B6197E33CE045AECCD0',
  },
  secure: false, // Use TLS, don't use SSL
};

const prismaAdapter = PrismaAdapter(db);

// Override the createUser function to handle username properly
const customAdapter = {
  ...prismaAdapter,
  createUser: async (data) => {
    // Generate a random temporary username to avoid conflicts
    const tempUsername = `user_${nanoid(10)}`;
    
    // Use provider name if available, otherwise extract from email
    let displayName = data.name;
    if (!displayName) {
    // Extract name from email (everything before @)
    const emailName = data.email.split('@')[0];
    // Capitalize first letter and replace special characters with spaces
      displayName = emailName
      .charAt(0).toUpperCase() + 
      emailName.slice(1)
      .replace(/[._-]/g, ' ');
    }
    
    // Create user with temporary username and provider name/image
    const user = await db.user.create({
      data: {
        email: data.email,
        emailVerified: data.emailVerified,
        image: data.image, // Discord/Google/GitHub avatar
        name: displayName,
        username: tempUsername // Use temporary username
      }
    });

    return user;
  }
};

export const authOptions = {
  adapter: customAdapter,
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    newUser: '/onboarding',
    signIn: '/login',
    error: '/login',
    verifyRequest: '/verify-request',
  },

  providers: [
    EmailProvider({
      server: SMTP_CONFIG,
      from: process.env.EMAIL_FROM || 'no-reply@vibez.lol',
      maxAge: 24 * 60 * 60, // 24 hours
      async sendVerificationRequest({
        identifier: email,
        url,
        provider: { from },
      }) {
        try {
          // Get current hostname from URL
          let domain = 'vibez.lol';
          try {
            const urlObj = new URL(url);
            domain = urlObj.hostname;
          } catch (e) {
            console.error('Error parsing URL:', e);
          }

          // Generate email using the new template
          const emailHtml = magicLinkEmail({ url, domain });

          // Send the email
          await sendEmail({
            to: email,
            subject: `Sign in to ${domain}`,
            html: emailHtml,
            text: `Sign in to ${domain}\n\nClick this link to sign in:\n${url}\n\nThis link is valid for 24 hours.\n\nIf you didn't request this email, you can safely ignore it.`,
            sender: from || `${domain} <no-reply@vibez.lol>`
          });
          
          return url;
        } catch (error) {
          console.error('Email verification error:', error);
          throw new Error(`Failed to send verification email. Please try again or contact support.`);
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
      profile(profile) {
        // Build Discord avatar URL
        let avatarUrl = null;
        if (profile.avatar) {
          // Animated avatars start with 'a_'
          const format = profile.avatar.startsWith('a_') ? 'gif' : 'png';
          avatarUrl = `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.${format}?size=256`;
        } else {
          // Default Discord avatar based on discriminator or user id
          const defaultIndex = profile.discriminator === '0' 
            ? (BigInt(profile.id) >> 22n) % 6n 
            : parseInt(profile.discriminator) % 5;
          avatarUrl = `https://cdn.discordapp.com/embed/avatars/${defaultIndex}.png`;
        }
        
        return {
          id: profile.id,
          name: profile.global_name || profile.username,
          email: profile.email,
          image: avatarUrl,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account, profile }) {
      // For OAuth providers, check if user exists (for login, not linking)
      // Account linking is handled by a separate endpoint
      if (account?.provider !== 'email' && profile?.email) {
        const existingUser = await db.user.findFirst({
          where: { 
            OR: [
              { email: profile.email.toLowerCase() },
              { accounts: { some: { providerAccountId: account.providerAccountId } } }
            ]
          },
          select: { id: true },
        });
        
        // If no existing user, redirect to register
        if (!existingUser) {
          return '/register?error=NoAccount&message=Please+sign+up+first+to+agree+to+our+terms';
        }
      }
      
      return true;
    },

    async session({ token, session }) {
      if (!token) return null;

      // Include only essential user data while keeping original property names
      session.user = {
        id: token.id,
        handle: token.handle,
        name: token.name,  // Keep name for compatibility
        isNewUser: token.isNewUser === 1
      };

      return session;
    },

    async jwt({ token, user, isNewUser }) {
      // Initial sign-in
      if (user) {
        // Store minimal data with original property names
        token = { 
          id: user.id,
          handle: user.handle,
          name: user.name,
          isNewUser: isNewUser ? 1 : 0  // Use numeric for storage efficiency
        };
        return token;
      }

      // Only fetch handle if it's missing
      if (!token.handle) {
        const userData = await db.user.findUnique({
          where: { id: token.id },
          select: { handle: true, name: true }
        });
        
        if (userData) {
          token.handle = userData.handle;
          token.name = userData.name;
        }
      }

      return token;
    },

    async redirect({ url, baseUrl }) {
      // Check if this is a callback URL
      if (url.startsWith('/api/auth/callback')) {
        // Get the token from the URL
        const token = url.split('token=')[1]?.split('&')[0];
        
        if (token) {
          // Find the verification token
          const verificationToken = await db.verificationToken.findFirst({
            where: { token }
          });
          
          if (verificationToken) {
            // Check if this is a new user
            const user = await db.user.findFirst({
              where: { email: verificationToken.identifier },
              select: { handle: true }
            });
            
            if (!user || !user.handle) {
              return `/onboarding`;
            }
          }
        }
      }
      
      // Default redirect to admin
      return '/admin';
    }
  },

  events: {
    async signIn({ user, account, isNewUser }) {
      // Log sign-in activity and update last login time
      if (user?.id) {
        try {
          // Update last login timestamp
          await db.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          });

          await logActivity(
            user.id,
            ACTIVITY_ACTIONS.LOGIN,
            ACTIVITY_CATEGORIES.AUTH,
            {
              description: `Signed in via ${account?.provider || 'email'}`,
              metadata: {
                provider: account?.provider || 'email',
                isNewUser: isNewUser || false,
              },
            }
          );

          // Schedule founder welcome email for new users (5 minutes after signup)
          // Note: The immediate welcome email is sent after onboarding when they set their handle
          // The founder email is sent 5 min later as a personal follow-up
          if (isNewUser) {
            const FIVE_MINUTES = 5 * 60 * 1000;
            setTimeout(async () => {
              try {
                const baseUrl = process.env.NEXTAUTH_URL || 'https://vibez.lol';
                if (process.env.INTERNAL_API_KEY) {
                  await fetch(`${baseUrl}/api/send-followup-email`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'x-internal-key': process.env.INTERNAL_API_KEY,
                    },
                    body: JSON.stringify({ userId: user.id }),
                  });
                }
                console.log(`Scheduled founder welcome email for user ${user.id}`);
              } catch (error) {
                console.error('Failed to send founder welcome email:', error);
              }
            }, FIVE_MINUTES);
          }
        } catch (error) {
          console.error('Failed to log sign-in activity:', error);
        }
      }
    },
    async signOut({ token }) {
      // Log sign-out activity
      if (token?.id) {
        try {
          await logActivity(
            token.id,
            ACTIVITY_ACTIONS.LOGOUT,
            ACTIVITY_CATEGORIES.AUTH
          );
        } catch (error) {
          console.error('Failed to log sign-out activity:', error);
        }
      }
    },
  },
};

export default NextAuth(authOptions);