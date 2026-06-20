import { NextRequest, NextResponse } from 'next/server';
import { getContacts } from '@/lib/db-store';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('company_id') || undefined;
    const jobId = searchParams.get('job_id') || undefined;
    
    const contacts = await getContacts(companyId, jobId);
    return NextResponse.json(contacts);
  } catch (error) {
    console.error('API contacts GET failed:', error);
    return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 });
  }
}
