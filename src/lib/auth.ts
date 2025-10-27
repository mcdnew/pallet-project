import { NextAuthOptions } from 'next-auth'
import EmailProvider from 'next-auth/providers/email'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { prisma } from './prisma'
import { sendMagicLinkEmail } from './email'
import { logger } from './logger'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    EmailProvider({
      server: {
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT || '1025'),
        auth: process.env.EMAIL_USER
          ? {
              user: process.env.EMAIL_USER,
              pass: process.env.EMAIL_PASS,
            }
          : undefined,
      },
      from: process.env.EMAIL_FROM,
      async sendVerificationRequest({ identifier: email, url, token }) {
        try {
          await sendMagicLinkEmail(email, token)
        } catch (error) {
          logger.error({ error, email }, 'Failed to send verification email')
          throw error
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async session({ session, token }) {
      if (session?.user && token.sub) {
        const account = await prisma.account.findUnique({
          where: { email: session.user.email! },
          include: { company: true },
        })

        if (account) {
          session.user.id = account.id
          session.user.role = account.role
          session.user.companyId = account.companyId
          session.user.company = account.company
        }
      }
      return session
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id
      }
      return token
    },
  },
  pages: {
    signIn: '/login',
    verifyRequest: '/login?verify=true',
    error: '/login',
  },
  debug: process.env.NODE_ENV === 'development',
}
