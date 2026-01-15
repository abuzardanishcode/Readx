import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import ForumPost from '@/models/ForumPost';
import mongoose from 'mongoose';

// GET - Fetch single post
export async function GET(req, { params }) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: 'Invalid post ID' },
        { status: 400 }
      );
    }

    const post = await ForumPost.findById(id)
      .populate('author', 'name image')
      .populate('comments.user', 'name image');

    if (!post) {
      return Response.json(
        { success: false, error: 'Post not found' },
        { status: 404 }
      );
    }

    // Increment views
    post.views += 1;
    await post.save();

    return Response.json({ success: true, post });
  } catch (e) {
    console.error('❌ Get forum post error:', e);
    return Response.json(
      { success: false, error: 'Failed to fetch post', details: e.message },
      { status: 500 }
    );
  }
}

// PUT - Update post
export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return Response.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { id } = await params;
    const body = await req.json();

    const post = await ForumPost.findById(id);

    if (!post) {
      return Response.json(
        { success: false, error: 'Post not found' },
        { status: 404 }
      );
    }

    // Check if user is the author
    if (post.author.toString() !== session.user.id && session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'You can only edit your own posts' },
        { status: 403 }
      );
    }

    // Update fields
    if (body.title) post.title = body.title;
    if (body.description) post.description = body.description;
    if (body.bookNeeded !== undefined) post.bookNeeded = body.bookNeeded;
    if (body.status) post.status = body.status;
    if (body.tags) post.tags = body.tags;

    await post.save();
    await post.populate('author', 'name image');

    return Response.json({ success: true, post, message: 'Post updated successfully' });
  } catch (e) {
    console.error('❌ Update forum post error:', e);
    return Response.json(
      { success: false, error: 'Failed to update post', details: e.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete post
export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return Response.json(
        { success: false, error: 'Unauthorized' },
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

    // Check if user is the author or admin
    if (post.author.toString() !== session.user.id && session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'You can only delete your own posts' },
        { status: 403 }
      );
    }

    await ForumPost.findByIdAndDelete(id);

    return Response.json({ success: true, message: 'Post deleted successfully' });
  } catch (e) {
    console.error('❌ Delete forum post error:', e);
    return Response.json(
      { success: false, error: 'Failed to delete post', details: e.message },
      { status: 500 }
    );
  }
}
