import { NextRequest, NextResponse } from 'next/server';
import { getCompanies, getContacts, addExport } from '@/lib/db-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { job_id, format } = body;

    if (!job_id || !format) {
      return NextResponse.json({ error: 'Missing job_id or format' }, { status: 400 });
    }

    const companies = await getCompanies(job_id);
    const contacts = await getContacts(undefined, job_id);

    if (companies.length === 0) {
      return NextResponse.json({ error: 'No data found for this job' }, { status: 404 });
    }

    let csvContent = '';
    let filename = `export_${job_id}.${format === 'excel' ? 'xls' : 'csv'}`;
    let contentType = 'text/csv';

    // Helper to escape CSV fields
    const esc = (val: any) => {
      if (val === null || val === undefined) return '""';
      let str = typeof val === 'object' ? val.join(', ') : String(val);
      str = str.replace(/"/g, '""');
      return `"${str}"`;
    };

    if (format === 'salesforce') {
      // Salesforce Lead Schema Headers
      const headers = ['FirstName', 'LastName', 'Title', 'Company', 'Email', 'Phone', 'Website', 'Industry', 'NumberOfEmployees', 'LeadSource', 'Rating'];
      csvContent += headers.join(',') + '\n';

      contacts.forEach(c => {
        const comp = companies.find(com => com.id === c.company_id);
        const row = [
          esc(c.first_name),
          esc(c.last_name),
          esc(c.job_title),
          esc(comp?.company_name || ''),
          esc(c.email),
          esc(c.phone),
          esc(comp?.website || ''),
          esc(comp?.industry || ''),
          esc(comp?.employee_count || ''),
          'Cority AI Agent',
          esc((comp?.lead_score || 0) > 85 ? 'Hot' : (comp?.lead_score || 0) > 60 ? 'Warm' : 'Cold')
        ];
        csvContent += row.join(',') + '\n';
      });
      filename = `salesforce_import_${job_id}.csv`;
    } else if (format === 'hubspot') {
      // HubSpot Lead Schema Headers
      const headers = ['First Name', 'Last Name', 'Job Title', 'Company Name', 'Email', 'Phone Number', 'Website', 'Industry', 'Number of Employees', 'Lead Status'];
      csvContent += headers.join(',') + '\n';

      contacts.forEach(c => {
        const comp = companies.find(com => com.id === c.company_id);
        const row = [
          esc(c.first_name),
          esc(c.last_name),
          esc(c.job_title),
          esc(comp?.company_name || ''),
          esc(c.email),
          esc(c.phone),
          esc(comp?.website || ''),
          esc(comp?.industry || ''),
          esc(comp?.employee_count || ''),
          'NEW'
        ];
        csvContent += row.join(',') + '\n';
      });
      filename = `hubspot_import_${job_id}.csv`;
    } else {
      // Standard CSV/Excel structure
      const headers = [
        'Company Name', 'Website', 'Industry', 'Employees', 'Revenue', 'Headquarters', 'Funding', 
        'Technologies', 'Lead Score', 'Contact First Name', 'Contact Last Name', 'Job Title', 
        'Department', 'Email', 'Phone', 'LinkedIn', 'Decision Maker Score'
      ];
      csvContent += headers.join(',') + '\n';

      contacts.forEach(c => {
        const comp = companies.find(com => com.id === c.company_id);
        const row = [
          esc(comp?.company_name || ''),
          esc(comp?.website || ''),
          esc(comp?.industry || ''),
          esc(comp?.employee_count || ''),
          esc(comp?.revenue || ''),
          esc(comp?.headquarters || ''),
          esc(comp?.funding || ''),
          esc(comp?.technologies || ''),
          esc(comp?.lead_score || ''),
          esc(c.first_name),
          esc(c.last_name),
          esc(c.job_title),
          esc(c.department),
          esc(c.email),
          esc(c.phone),
          esc(c.linkedin),
          esc(c.decision_maker_score)
        ];
        csvContent += row.join(',') + '\n';
      });
    }

    // Add record to database exports history
    await addExport({
      job_id,
      format,
      file_url: `/exports/${filename}`
    });

    return NextResponse.json({
      success: true,
      filename,
      data: csvContent,
      contentType
    });

  } catch (error) {
    console.error('API export POST failed:', error);
    return NextResponse.json({ error: 'Failed to generate export file' }, { status: 500 });
  }
}
