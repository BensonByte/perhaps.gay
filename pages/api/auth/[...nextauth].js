// fixed 4/7/2025

import { PrismaAdapter } from '@next-auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import EmailProvider from 'next-auth/providers/email';
import { db } from '@/lib/db';
import NextAuth from 'next-auth/next';
import { nanoid } from 'nanoid';
import { sendEmail, generateEmailTemplate } from '@/lib/email';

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
    
    // Extract name from email (everything before @)
    const emailName = data.email.split('@')[0];
    // Capitalize first letter and replace special characters with spaces
    const formattedName = emailName
      .charAt(0).toUpperCase() + 
      emailName.slice(1)
      .replace(/[._-]/g, ' ');
    
    // Create user with temporary username and name from email
    const user = await db.user.create({
      data: {
        email: data.email,
        emailVerified: data.emailVerified,
        image: data.image,
        name: formattedName,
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
            // Parse the URL to get the host
            const urlObj = new URL(url);
            domain = urlObj.hostname;
          } catch (e) {
            console.error('Error parsing URL:', e);
          }

          // Generate email template
          const emailHtml = generateEmailTemplate({
            title: `Sign in to ${domain}`, 
            message: 'We\'ve sent you a magic link to sign in to your account.',
            buttonText: 'Continue to Sign In',
            buttonUrl: url,
            domain,
            features: [
              {
                icon: 'clock',
                title: 'Limited time access',
                description: 'This magic link is valid for 24 hours only.'
              },
              {
                icon: 'lock',
                title: 'Secure one-time use',
                description: 'For your security, this link will expire after use.'
              }
            ],
            footer: "If you didn't request this email, you can safely ignore it."
          });

          // Send the email
          await sendEmail({
            to: email,
            subject: `Sign in to ${domain}`,
            html: emailHtml,
            text: `Welcome to ${domain}!\n\nClick this link to sign in:\n${url}\n\nThis link is valid for 24 hours. If you don't see the email, check your spam folder.\n\nIf you didn't request this email, you can safely ignore it.\n\nIf you believe you received this email by mistake, contact support at ${domain}/support`,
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
  ],

  callbacks: {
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
};

export default NextAuth(authOptions);