import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export async function POST(req) {
  try {
    console.log('=== RESET PASSWORD REQUEST ===');
    
    let body;
    try {
      body = await req.json();
      console.log('📦 Request body received');
      console.log('🔑 Token exists:', !!body.token);
      console.log('🔑 Token value:', body.token);
      console.log('📏 Token length:', body.token?.length);
    } catch (e) {
      console.error('Failed to parse JSON:', e);
      return new Response(
        JSON.stringify({ error: 'Invalid request body' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      console.error('Validation failed:', parsed.error.errors);
      return new Response(
        JSON.stringify({ 
          error: parsed.error.errors[0]?.message || 'Invalid input',
          details: parsed.error.errors 
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();
    console.log('DB connected');

    // Hash the token to match DB
    const hashedToken = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
    console.log('🔒 Hashed token for lookup:', hashedToken);
    console.log('📏 Hashed token length:', hashedToken.length);

    // Debug: Check all users with reset tokens
    const allUsersWithTokens = await User.find({ 
      resetPasswordToken: { $exists: true, $ne: null } 
    }).select('email resetPasswordToken resetPasswordExpires');
    
    console.log('\n📊 All users with reset tokens in DB:');
    allUsersWithTokens.forEach(u => {
      console.log(`  - ${u.email}`);
      console.log(`    Token: ${u.resetPasswordToken}`);
      console.log(`    Expires: ${u.resetPasswordExpires}`);
      console.log(`    Expired: ${u.resetPasswordExpires < Date.now()}`);
      console.log(`    Matches: ${u.resetPasswordToken === hashedToken}`);
    });

    // Find user with valid token and not expired
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      console.log('❌ No user found with valid token');
      
      // Check if token exists but expired
      const expiredUser = await User.findOne({ resetPasswordToken: hashedToken });
      if (expiredUser) {
        console.log('⏰ Token exists but expired for:', expiredUser.email);
        console.log('   Expired at:', expiredUser.resetPasswordExpires);
        console.log('   Current time:', new Date());
        return new Response(
          JSON.stringify({ error: 'Reset link has expired. Please request a new one.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      console.log('🔍 Token not found in database at all');
      return new Response(
        JSON.stringify({ error: 'Invalid or expired reset token' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ User found:', user.email);

    // Hash new password
    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
    console.log('🔐 Password hashed');

    // Update password and clear reset token
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    console.log('✅ Password updated successfully for:', user.email);
    console.log('==============================\n');

    return new Response(
      JSON.stringify({ 
        message: 'Password reset successful. You can now login with your new password.',
        success: true 
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('Reset password error:', e);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to reset password',
        details: e.message 
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
