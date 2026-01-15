import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import ForumPost from '@/models/ForumPost';

export async function POST(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return Response.json(
        { success: false, error: 'You must be logged in to like posts' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { id } = await params;
    const post = await ForumPost.findById(id);

    if (!post) {
      return Response.json(
        { success: false, error: 'Post not found' },
        { status: 404 }
      );
    }

    const userIndex = post.likes.indexOf(session.user.id);

    if (userIndex > -1) {
      // Unlike
      post.likes.splice(userIndex, 1);
    } else {
      // Like
      post.likes.push(session.user.id);
    }

    await post.save();

    return Response.json({
      success: true,
      liked: userIndex === -1,
      likesCount: post.likes.length
    });
  } catch (e) {
    console.error('❌ Like post error:', e);
    return Response.json(
      { success: false, error: 'Failed to like post', details: e.message },
      { status: 500 }
    );
  }
}
