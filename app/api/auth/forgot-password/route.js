import dbConnect from '@/lib/db';
import User from '@/models/User';
import crypto from 'crypto';
import { z } from 'zod';
import { sendPasswordResetEmail } from '@/lib/email';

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
    
    console.log('🔑 Plain token (sent in email):', resetToken);
    console.log('🔒 Hashed token (saved to DB):', hashedToken);
    console.log('📏 Plain token length:', resetToken.length);
    console.log('📏 Hashed token length:', hashedToken.length);

    // Save token and expiry (1 hour)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 3600000);
    await user.save();
    
    console.log('✅ Token saved to DB. Expires at:', user.resetPasswordExpires);
    
    // Verify the save worked
    const verifyUser = await User.findById(user._id);
    console.log('🔍 Verified DB token:', verifyUser.resetPasswordToken);
    console.log('🔍 Token matches:', verifyUser.resetPasswordToken === hashedToken);

    // Create reset URL
    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    console.log('📧 Reset URL:', resetUrl);

    // Send email via Gmail SMTP
    try {
      await sendPasswordResetEmail(user.email, resetUrl);
      console.log('✅ Password reset email sent successfully to:', user.email);
    } catch (emailError) {
      console.error('❌ Failed to send email:', emailError);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to send reset email. Please try again later.',
          success: false
        }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('==============================\n');

    return new Response(
      JSON.stringify({ 
        message: 'Password reset link has been sent to your email.',
        success: true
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
