import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import ForumPost from '@/models/ForumPost';

export async function POST(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return Response.json(
        { success: false, error: 'You must be logged in to comment' },
        { status: 401 }
      );
    }

    // Check if user is suspended
    if (session.user.status === 'suspended' && session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'Your account is suspended. You cannot comment.' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { id } = await params;
    const { text } = await req.json();

    if (!text || !text.trim()) {
      return Response.json(
        { success: false, error: 'Comment text is required' },
        { status: 400 }
      );
    }

    const post = await ForumPost.findById(id);

    if (!post) {
      return Response.json(
        { success: false, error: 'Post not found' },
        { status: 404 }
      );
    }

    post.comments.push({
      user: session.user.id,
      text: text.trim()
    });

    await post.save();
    await post.populate('comments.user', 'name image');

    const newComment = post.comments[post.comments.length - 1];

    return Response.json({
      success: true,
      comment: newComment,
      message: 'Comment added successfully'
    });
  } catch (e) {
    console.error('❌ Add comment error:', e);
    return Response.json(
      { success: false, error: 'Failed to add comment', details: e.message },
      { status: 500 }
    );
  }
}
