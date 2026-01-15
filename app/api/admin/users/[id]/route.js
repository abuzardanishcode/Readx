import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Book from '@/models/Book';
import ForumPost from '@/models/ForumPost';
import mongoose from 'mongoose';

// Check if user is admin
async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') {
    return { authorized: false, session: null };
  }
  return { authorized: true, session };
}

// GET - Get single user details
export async function GET(req, { params }) {
  try {
    const { authorized } = await checkAdmin();
    if (!authorized) {
      return Response.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await dbConnect();
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: 'Invalid user ID' },
        { status: 400 }
      );
    }

    const user = await User.findById(id).select('-password').lean();
    if (!user) {
      return Response.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return Response.json({ success: true, user });
  } catch (e) {
    console.error('❌ Get user error:', e);
    return Response.json(
      { success: false, error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

// PUT - Update user
export async function PUT(req, { params }) {
  try {
    const { authorized } = await checkAdmin();
    if (!authorized) {
      return Response.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await dbConnect();
    const { id } = await params;
    const body = await req.json();

    const user = await User.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return Response.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    console.log('✅ User updated by admin:', user.email);

    return Response.json({
      success: true,
      user,
      message: 'User updated successfully'
    });
  } catch (e) {
    console.error('❌ Update user error:', e);
    return Response.json(
      { success: false, error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

// DELETE - Delete user
export async function DELETE(req, { params }) {
  try {
    const { authorized } = await checkAdmin();
    if (!authorized) {
      return Response.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await dbConnect();
    const { id } = await params;

    // Delete user's books
    await Book.deleteMany({ owner: id });

    // Delete user's forum posts
    await ForumPost.deleteMany({ author: id });

    // Remove user's comments from all posts
    await ForumPost.updateMany(
      { 'comments.user': id },
      { $pull: { comments: { user: id } } }
    );

    // Delete user
    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return Response.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    console.log('✅ User deleted by admin:', user.email);

    return Response.json({
      success: true,
      message: 'User and all associated data deleted successfully'
    });
  } catch (e) {
    console.error('❌ Delete user error:', e);
    return Response.json(
      { success: false, error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}
