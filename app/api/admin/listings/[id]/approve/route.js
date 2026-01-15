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

    const book = await Book.findByIdAndUpdate(
      id,
      { 
        status: 'Active',
        approvedBy: session.user.id,
        approvedAt: new Date(),
        reviewedAt: new Date(),
        $unset: { rejectionReason: 1 } // Clear rejection reason if any
      },
      { new: true }
    ).populate('owner', 'name email');

    if (!book) {
      return Response.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    console.log('✅ Book approved:', book.title, 'by admin:', session.user.name);

    // TODO: Send notification email to user
    // await sendEmail(book.owner.email, 'Your book listing has been approved!');

    return Response.json({
      success: true,
      book,
      message: 'Listing approved successfully'
    });
  } catch (e) {
    console.error('❌ Approve listing error:', e);
    return Response.json(
      { success: false, error: 'Failed to approve listing' },
      { status: 500 }
    );
  }
}
