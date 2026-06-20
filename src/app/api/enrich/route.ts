import { NextRequest, NextResponse } from 'next/server';
import { getCompanyById, updateCompany, getContactById, updateContact } from '@/lib/db-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { company_id, contact_id } = body;

    if (company_id) {
      const company = await getCompanyById(company_id);
      if (!company) {
        return NextResponse.json({ error: 'Company not found' }, { status: 404 });
      }

      // Simulate enrichment by adding extra tags/signals and boosting score
      const addedTechs = ['GraphQL', 'Next.js', 'Framer Motion', 'Tailwind CSS'].filter(t => !company.technologies.includes(t));
      const technologies = [...company.technologies, ...addedTechs];
      
      const growth_signals = [...company.growth_signals];
      if (!growth_signals.includes('Data enriched via manual sync')) {
        growth_signals.push('Data enriched via manual sync');
      }

      const lead_score = Math.min(100, company.lead_score + 5);
      
      const updatedCompany = await updateCompany(company_id, {
        technologies,
        growth_signals,
        lead_score
      });

      return NextResponse.json({ success: true, company: updatedCompany });
    }

    if (contact_id) {
      const contact = await getContactById(contact_id);
      if (!contact) {
        return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
      }

      // Simulate contact enrichment
      const phone = contact.phone || '+1 (800) 555-0199';
      const linkedin = contact.linkedin || `linkedin.com/in/${contact.first_name.toLowerCase()}-${contact.last_name.toLowerCase()}`;
      const decision_maker_score = Math.min(100, contact.decision_maker_score + 10);

      const updatedContact = await updateContact(contact_id, {
        phone,
        linkedin,
        decision_maker_score
      });

      return NextResponse.json({ success: true, contact: updatedContact });
    }

    return NextResponse.json({ error: 'Missing company_id or contact_id' }, { status: 400 });
  } catch (error) {
    console.error('API enrich POST failed:', error);
    return NextResponse.json({ error: 'Failed to enrich record' }, { status: 500 });
  }
}
