import { NextRequest, NextResponse } from 'next/server';
import { getCompanies, getContacts, addSalesforceSyncLog } from '@/lib/db-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { job_id } = body;

    if (!job_id) {
      return NextResponse.json({ error: 'Missing job_id' }, { status: 400 });
    }

    const companies = await getCompanies(job_id);
    const contacts = await getContacts(undefined, job_id);

    if (companies.length === 0) {
      return NextResponse.json({ error: 'No data found to sync' }, { status: 404 });
    }

    // Simulate network delay to Salesforce API
    await new Promise(resolve => setTimeout(resolve, 1500));

    const recordCount = contacts.length;
    
    // Add record to sync log
    const syncLog = await addSalesforceSyncLog({
      job_id,
      synced_records_count: recordCount,
      status: 'success'
    });

    return NextResponse.json({
      success: true,
      synced_records: recordCount,
      log: syncLog
    });

  } catch (error) {
    console.error('API salesforce sync failed:', error);
    return NextResponse.json({ error: 'Failed to sync to Salesforce' }, { status: 500 });
  }
}
