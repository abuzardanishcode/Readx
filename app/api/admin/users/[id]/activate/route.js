import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import User from '@/models/User';

export async function POST(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await dbConnect();
    const { id } = await params;

    const user = await User.findByIdAndUpdate(
      id,
      { status: 'active' },
      { new: true }
    ).select('-password');

    if (!user) {
      return Response.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    console.log('✅ User activated:', user.email);

    return Response.json({
      success: true,
      user,
      message: 'User activated successfully'
    });
  } catch (e) {
    console.error('❌ Activate user error:', e);
    return Response.json(
      { success: false, error: 'Failed to activate user' },
      { status: 500 }
    );
  }
}
