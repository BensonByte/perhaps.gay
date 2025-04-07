// fixed 4/7/2025

import { PrismaAdapter } from '@next-auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import EmailProvider from 'next-auth/providers/email';
import { db } from '@/lib/db';
import NextAuth from 'next-auth/next';
import { nanoid } from 'nanoid';
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

// Initialize AWS SES client
const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'us-east-2',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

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
    maxAge: 30 * 24 * 60 * 60, // 30 days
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
      server: {
        host: process.env.AWS_REGION || 'us-east-2',
        port: 587,
        auth: {
          user: process.env.AWS_ACCESS_KEY_ID,
          pass: process.env.AWS_SECRET_ACCESS_KEY,
        },
      },
      from: process.env.AWS_SES_FROM_EMAIL,
      maxAge: 24 * 60 * 60, // 24 hours
      async sendVerificationRequest({
        identifier: email,
        url,
        provider: { from },
      }) {
        const emailHtml = `
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background: #f9fafb;">
            <tr>
              <td align="center" style="padding: 30px 0;">
                <table width="600" border="0" cellspacing="0" cellpadding="0" style="background: white; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
                  <tr>
                    <td style="padding: 30px;">
                      <h1 style="color: #111827; font-size: 24px; margin: 0 0 16px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">Welcome to Trackly!</h1>
                      <p style="color: #6b7280; font-size: 16px; margin: 0 0 32px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">Click the button below to sign in to your account.</p>
                      <table border="0" cellspacing="0" cellpadding="0">
                        <tr>
                          <td align="center" style="border-radius: 8px;" bgcolor="#000000">
                            <a href="${url}" target="_blank" style="font-size: 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #ffffff; text-decoration: none; border-radius: 8px; padding: 12px 24px; border: 1px solid #000000; display: inline-block; font-weight: 600;">Sign in to Trackly</a>
                          </td>
                        </tr>
                      </table>
                      <p style="color: #6b7280; font-size: 14px; margin: 32px 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">If you didn't request this email, you can safely ignore it.</p>
                      <p style="color: #6b7280; font-size: 14px; margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">The link will expire in 24 hours.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        `;

        const params = {
          Source: 'Trackly <no-reply@skypad.cc>',
          Destination: {
            ToAddresses: [email],
          },
          Message: {
            Subject: {
              Data: 'Sign in to Trackly',
              Charset: 'UTF-8',
            },
            Body: {
              Text: {
                Data: `Welcome to Trackly!\n\nClick this link to sign in:\n${url}\n\nIf you didn't request this email, you can safely ignore it.\n\nThe link will expire in 24 hours.`,
                Charset: 'UTF-8',
              },
              Html: {
                Data: emailHtml,
                Charset: 'UTF-8',
              },
            },
          },
        };

        try {
          const command = new SendEmailCommand(params);
          await sesClient.send(command);
          // console.log('Verification email sent successfully');
          return url;
        } catch (error) {
          console.error('SES error details:', {
            errorMessage: error.message,
            errorCode: error.Code,
            errorType: error.name,
            sender: 'no-reply@skypad.cc',
            recipient: email,
            region: process.env.AWS_REGION || 'us-east-2'
          });
          
          // Just throw the actual error now that we're in production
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
      if (!token) {
        return null;
      }

      const user = await db.user.findUnique({
        where: { id: token.id }
      });

      if (!user) {
        return null;
      }

      session.user = {
        ...session.user,
        id: token.id,
        name: user.name,
        email: user.email,
        handle: user.handle,
        isNewUser: token.isNewUser
      };

      return session;
    },

    async jwt({ token, user, account, profile, isNewUser }) {
      if (user) {
        // Initial sign in
        token.id = user.id;
        token.isNewUser = isNewUser;
      }

      // Return previous token if the user hasn't changed
      const existingUser = await db.user.findFirst({
        where: {
          email: token.email,
        },
      });

      if (!existingUser) {
        return token;
      }

      return {
        ...token,
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        handle: existingUser.handle,
      };
    },

    async redirect({ url, baseUrl }) {
      // Handle Google OAuth callback
      if (url.startsWith('/api/auth/callback/google')) {
        // Check if this is a new user or user without handle
        const session = await db.session.findFirst({
          orderBy: { expires: 'desc' },
          include: { user: true }
        });

        if (!session?.user || !session.user.handle) {
          return `/onboarding`;
        }
        return '/admin';
      }

      // Handle email verification callbacks
      if (url.includes('token=')) {
        const token = url.split('token=')[1]?.split('&')[0];
        if (token) {
          const verificationToken = await db.verificationToken.findFirst({
            where: { token }
          });
          
          if (verificationToken) {
            const user = await db.user.findFirst({
              where: { email: verificationToken.identifier }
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
