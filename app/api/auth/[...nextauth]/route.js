import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { z } from 'zod';

export const authOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: { email: { label: 'Email', type: 'email' }, password: { label: 'Password', type: 'password' } },
      async authorize(credentials) {
        const parse = z.object({ email: z.string().email(), password: z.string().min(6) }).safeParse(credentials);
        if (!parse.success) throw new Error('Invalid credentials');

        await dbConnect();
        const user = await User.findOne({ email: parse.data.email });
        if (!user || !user.password) throw new Error('User not found');
        const ok = await bcrypt.compare(parse.data.password, user.password);
        if (!ok) throw new Error('Invalid password');

        return { id: user._id.toString(), name: user.name, email: user.email, image: user.image, role: user.role };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      await dbConnect();
      if (account?.provider === 'google') {
        const existing = await User.findOne({ email: user.email });
        if (!existing) {
          await User.create({
            name: user.name,
            email: user.email,
            image: user.image,
            provider: 'google',
            isVerified: true,
          });
        } else if (existing.provider !== 'google') {
          // Optionally link; here we just allow login
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id || token.uid;
        token.role = user.role || token.role || 'user';
      } else {
        // hydrate from DB if needed
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.uid) {
        session.user.id = token.uid;
        session.user.role = token.role || 'user';
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
