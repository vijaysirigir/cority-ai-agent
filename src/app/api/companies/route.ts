import { NextRequest, NextResponse } from 'next/server';
import { getCompanies } from '@/lib/db-store';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('job_id') || undefined;
    
    const companies = await getCompanies(jobId);
    return NextResponse.json(companies);
  } catch (error) {
    console.error('API companies GET failed:', error);
    return NextResponse.json({ error: 'Failed to fetch companies' }, { status: 500 });
  }
}
