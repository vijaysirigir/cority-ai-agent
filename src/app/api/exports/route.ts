import { NextRequest, NextResponse } from 'next/server';
import { getExports } from '@/lib/db-store';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('job_id') || undefined;
    
    const exports = await getExports(jobId);
    return NextResponse.json(exports);
  } catch (error) {
    console.error('API exports GET failed:', error);
    return NextResponse.json({ error: 'Failed to fetch exports' }, { status: 500 });
  }
}
