import { verifyEmailConnection, sendPasswordResetEmail } from '@/lib/email';

export async function GET() {
  try {
    // Verify connection
    const isConnected = await verifyEmailConnection();
    
    if (!isConnected) {
      return Response.json({ error: 'Gmail SMTP connection failed' }, { status: 500 });
    }

    // Send test email
    await sendPasswordResetEmail(
      process.env.GMAIL_USER!,
      'http://localhost:3000/test'
    );

    return Response.json({ message: 'Test email sent successfully!' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
