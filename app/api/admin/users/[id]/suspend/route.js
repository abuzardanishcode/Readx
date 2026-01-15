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
      { status: 'suspended' },
      { new: true }
    ).select('-password');

    if (!user) {
      return Response.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    console.log('✅ User suspended:', user.email);

    return Response.json({
      success: true,
      user,
      message: 'User suspended successfully'
    });
  } catch (e) {
    console.error('❌ Suspend user error:', e);
    return Response.json(
      { success: false, error: 'Failed to suspend user' },
      { status: 500 }
    );
  }
}
