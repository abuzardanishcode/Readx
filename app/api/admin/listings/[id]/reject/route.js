import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';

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
    const { reason } = await req.json();

    if (!reason || !reason.trim()) {
      return Response.json(
        { success: false, error: 'Rejection reason is required' },
        { status: 400 }
      );
    }

    const book = await Book.findByIdAndUpdate(
      id,
      { 
        status: 'Rejected',
        rejectionReason: reason,
        reviewedAt: new Date(),
        $unset: { approvedBy: 1, approvedAt: 1 } // Clear approval data if any
      },
      { new: true }
    ).populate('owner', 'name email');

    if (!book) {
      return Response.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    console.log('✅ Book rejected:', book.title, 'by admin:', session.user.name);

    // TODO: Send notification email to user
    // await sendEmail(book.owner.email, 'Your book listing was rejected', reason);

    return Response.json({
      success: true,
      book,
      message: 'Listing rejected'
    });
  } catch (e) {
    console.error('❌ Reject listing error:', e);
    return Response.json(
      { success: false, error: 'Failed to reject listing' },
      { status: 500 }
    );
  }
}
