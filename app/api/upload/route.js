import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!file) {
      return Response.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique filename
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const filename = `${uniqueSuffix}-${file.name}`;
    const filepath = join(process.cwd(), 'public', 'uploads', filename);

    // Save file
    await writeFile(filepath, buffer);
    
    const url = `/uploads/${filename}`;

    console.log('✅ File uploaded:', url);

    return Response.json({ success: true, url });
  } catch (e) {
    console.error('❌ Upload error:', e);
    return Response.json({ error: 'Upload failed', details: e.message }, { status: 500 });
  }
}
