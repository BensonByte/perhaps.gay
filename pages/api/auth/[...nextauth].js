// fixed 4/7/2025

import NextAuth from 'next-auth';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import EmailProvider from 'next-auth/providers/email';
import { db } from '@/lib/db';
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

// Create a custom adapter by extending the Prisma adapter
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

// Handle multiple domains for callbacks
const trustHosts = process.env.NEXT_PUBLIC_TRUSTED_HOSTS
  ? process.env.NEXT_PUBLIC_TRUSTED_HOSTS.split(',')
  : [];

// Configuration object
const authOptions = {
  adapter: customAdapter,
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt', // Change to jwt to avoid database session issues
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 30 * 24 * 60 * 60, // 30 days
      },
    },
  },
  jwt: {
    // Reduce JWT encoding size
    encode: async ({ secret, token }) => {
      // Minimum data in the token
      const minimalToken = {
        sub: token.sub, 
        email: token.email,
        name: token.name
      };
      
      return require('jsonwebtoken').sign(minimalToken, secret, { 
        algorithm: 'HS256',
        // Short expiry, will be refreshed by session handler
        expiresIn: '1d' 
      });
    },
    decode: async ({ secret, token }) => {
      if (!token) return null;
      try {
        return require('jsonwebtoken').verify(token, secret, { algorithms: ['HS256'] });
      } catch (error) {
        return null;
      }
    }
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
          
          throw new Error(`Failed to send verification email. Please try again or contact support.`);
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      },
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      // Only add essential user data to the session
      if (session?.user) {
        session.user.id = token.sub;
        session.user.email = token.email;
        // Only add these if needed for immediate functionality
        if (token.name) session.user.name = token.name;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      // Only store essential data in the JWT
      if (user) {
        token.sub = user.id; // Keep the subject (user ID)
        token.email = user.email; // Email is often needed
        token.name = user.name; // Name is often displayed
        // Don't store other fields unless absolutely necessary
      }
      return token;
    },
    async signIn({ user, account, profile }) {
      // Log sign-in attempt details
      console.log("NEXTAUTH SIGNIN ATTEMPT", {
        provider: account?.provider,
        userId: user?.id,
        email: user?.email,
        timestamp: new Date().toISOString()
      });
      return true; // Allow sign in
    },
    async redirect({ url, baseUrl }) {
      // Enhanced logging for redirect callback
      console.log("NEXTAUTH REDIRECT", { 
        url, 
        baseUrl, 
        timestamp: new Date().toISOString(),
        trustHosts,
        hostname: url ? new URL(url).hostname : null,
        isTrustedHost: url ? trustHosts.includes(new URL(url).hostname) : false,
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
        NODE_ENV: process.env.NODE_ENV
      });
      
      // Support multiple domains for callback URLs
      if (url.startsWith('/')) {
        console.log("NEXTAUTH REDIRECT - Relative URL", { result: `${baseUrl}${url}` });
        return `${baseUrl}${url}`;
      }
      
      // Check if the URL is from a trusted host
      const hostname = new URL(url).hostname;
      if (baseUrl.startsWith('https://' + hostname) || trustHosts.includes(hostname)) {
        console.log("NEXTAUTH REDIRECT - Trusted host", { result: url });
        return url;
      }
      
      console.log("NEXTAUTH REDIRECT - Fallback to baseUrl", { result: baseUrl });
      return baseUrl;
    }
  },
  events: {
    async signIn(message) {
      console.log("NEXTAUTH EVENT: signIn", {
        user: message.user.email,
        account: message.account.provider,
        isNewUser: !!message.isNewUser,
        timestamp: new Date().toISOString()
      });
    },
    async signOut(message) {
      console.log("NEXTAUTH EVENT: signOut", {
        timestamp: new Date().toISOString()
      });
    },
    async error(message) {
      console.error("NEXTAUTH EVENT: error", {
        error: message.error,
        timestamp: new Date().toISOString()
      });
    },
    async session(message) {
      // Only log occasionally to prevent excessive logs
      if (Math.random() < 0.1) { // Log ~10% of sessions
        console.log("NEXTAUTH EVENT: session", {
          userId: message.session?.user?.id,
          timestamp: new Date().toISOString()
        });
      }
    }
  },
  debug: true, // Enable debug mode for all environments
};

// Export handlers
export { authOptions };
export default NextAuth(authOptions);