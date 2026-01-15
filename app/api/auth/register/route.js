import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  // Optional: only for seeding
  role: z.enum(['user', 'moderator', 'admin']).optional(),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: 'Invalid input' }), { status: 400 });
    }

    await dbConnect();
    const exists = await User.findOne({ email: parsed.data.email });
    if (exists) {
      return new Response(JSON.stringify({ error: 'Email already in use' }), { status: 409 });
    }

    const hash = await bcrypt.hash(parsed.data.password, 10);
    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: hash,
      role: parsed.data.role || 'user', // Default to 'user'
      provider: 'credentials',
      isVerified: true,
    });

    return new Response(
      JSON.stringify({ 
        id: user._id, 
        email: user.email,
        role: user.role 
      }), 
      { status: 201 }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Server error' }), { status: 500 });
  }
}
