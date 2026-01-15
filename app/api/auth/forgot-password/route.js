import dbConnect from '@/lib/db';
import User from '@/models/User';
import crypto from 'crypto';
import { z } from 'zod';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(req) {
  try {
    console.log('=== FORGOT PASSWORD REQUEST ===');
    
    const body = await req.json();
    console.log('Email:', body.email);
    
    const parsed = forgotPasswordSchema.safeParse(body);
    
    if (!parsed.success) {
      console.error('Validation error:', parsed.error.errors);
      return new Response(
        JSON.stringify({ error: parsed.error.errors[0]?.message || 'Invalid email' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();
    console.log('DB connected');

    // Find user by email
    const user = await User.findOne({ email: parsed.data.email });
    
    if (!user) {
      console.log('User not found, but returning success for security');
      return new Response(
        JSON.stringify({ 
          message: 'If an account exists with this email, a password reset link has been sent.',
          success: true
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('User found:', user.email);

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    console.log('Reset token generated');
    console.log('Plain token (for URL):', resetToken);
    console.log('Hashed token (stored in DB):', hashedToken);

    // Save token and expiry (1 hour)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour
    await user.save();
    
    console.log('Token saved to DB. Expires at:', user.resetPasswordExpires);

    // Create reset URL
    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    console.log('\n📧 PASSWORD RESET EMAIL (COPY THIS LINK) 📧');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('To:', user.email);
    console.log('Reset URL:', resetUrl);
    console.log('Token expires in 1 hour');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    return new Response(
      JSON.stringify({ 
        message: 'If an account exists with this email, a password reset link has been sent.',
        success: true,
        // IMPORTANT: Remove this in production - only for development
        devResetUrl: process.env.NODE_ENV === 'development' ? resetUrl : undefined
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('Forgot password error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to process request', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
