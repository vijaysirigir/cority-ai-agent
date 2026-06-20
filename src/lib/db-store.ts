import { supabase } from './supabase';
import crypto from 'crypto';

// Interface definitions
export interface Organization {
  id: string;
  name: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  organization_id: string;
}

export interface Project {
  id: string;
  name: string;
  organization_id: string;
}

export interface ResearchJob {
  id: string;
  project_id: string;
  prompt: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  total_companies_found: number;
  total_contacts_found: number;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  job_id: string;
  company_name: string;
  website: string;
  industry: string;
  employee_count: number;
  revenue: string;
  headquarters: string;
  funding: string;
  technologies: string[];
  growth_signals: string[];
  hiring_signals: string[];
  lead_score: number;
  created_at: string;
}

export interface Contact {
  id: string;
  company_id: string;
  first_name: string;
  last_name: string;
  job_title: string;
  department: string;
  linkedin: string;
  email: string;
  phone: string;
  seniority: string;
  decision_maker_score: number;
  created_at: string;
}

export interface AgentRun {
  id: string;
  job_id: string;
  agent_name: 'research_agent' | 'company_discovery' | 'contact_discovery' | 'data_enrichment' | 'lead_scoring' | 'crm_mapping' | 'export_agent';
  status: 'pending' | 'running' | 'completed' | 'failed';
  logs: string;
  started_at: string;
  completed_at?: string;
}

export interface ExportRecord {
  id: string;
  job_id: string;
  format: 'csv' | 'excel' | 'salesforce' | 'hubspot';
  file_url: string;
  created_at: string;
}

export interface SalesforceSyncLog {
  id: string;
  job_id: string;
  synced_records_count: number;
  status: 'success' | 'failed';
  error_message?: string;
  created_at: string;
}

export interface DatabaseState {
  organizations: Organization[];
  users: User[];
  projects: Project[];
  research_jobs: ResearchJob[];
  companies: Company[];
  contacts: Contact[];
  agent_runs: AgentRun[];
  exports: ExportRecord[];
  salesforce_sync_logs: SalesforceSyncLog[];
}

// Helper methods to query/mutate database state using Supabase client
export async function getJobs(): Promise<ResearchJob[]> {
  const { data, error } = await supabase
    .from('research_jobs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error in getJobs:', error);
    throw error;
  }
  return data || [];
}

export async function getOrCreateDefaultProject(): Promise<string> {
  const { data: projects } = await supabase
    .from('projects')
    .select('id')
    .limit(1);

  if (projects && projects.length > 0) {
    return projects[0].id;
  }

  const { data: orgs } = await supabase
    .from('organizations')
    .select('id')
    .limit(1);

  let orgId;
  if (orgs && orgs.length > 0) {
    orgId = orgs[0].id;
  } else {
    orgId = crypto.randomUUID();
    await supabase.from('organizations').insert({ id: orgId, name: 'Default Organization' });
  }

  const projId = crypto.randomUUID();
  await supabase.from('projects').insert({
    id: projId,
    name: 'Default Project',
    organization_id: orgId
  });

  return projId;
}

export async function addJob(prompt: string, projectId?: string): Promise<ResearchJob> {
  let resolvedProjectId = projectId;
  if (!resolvedProjectId) {
    resolvedProjectId = await getOrCreateDefaultProject();
  }

  const newJob: Omit<ResearchJob, 'created_at' | 'updated_at'> = {
    id: crypto.randomUUID(),
    project_id: resolvedProjectId,
    prompt,
    status: 'pending',
    progress: 0,
    total_companies_found: 0,
    total_contacts_found: 0,
  };

  const { data, error } = await supabase
    .from('research_jobs')
    .insert(newJob)
    .select()
    .single();

  if (error) {
    console.error('Error in addJob:', error);
    throw error;
  }
  return data;
}

export async function updateJob(jobId: string, updates: Partial<ResearchJob>): Promise<ResearchJob | null> {
  const { data, error } = await supabase
    .from('research_jobs')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', jobId)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error in updateJob:', error);
    throw error;
  }
  return data;
}

export async function getCompanies(jobId?: string): Promise<Company[]> {
  let query = supabase.from('companies').select('*');
  if (jobId) {
    query = query.eq('job_id', jobId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error in getCompanies:', error);
    throw error;
  }
  return data || [];
}

export async function getCompanyById(companyId: string): Promise<Company | null> {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('id', companyId)
    .maybeSingle();

  if (error) {
    console.error('Error in getCompanyById:', error);
    throw error;
  }
  return data;
}

export async function updateCompany(companyId: string, updates: Partial<Company>): Promise<Company | null> {
  const { data, error } = await supabase
    .from('companies')
    .update(updates)
    .eq('id', companyId)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error in updateCompany:', error);
    throw error;
  }
  return data;
}

export async function addCompany(company: Omit<Company, 'id' | 'created_at'>): Promise<Company> {
  const newCompany = {
    ...company,
    id: crypto.randomUUID(),
  };

  const { data, error } = await supabase
    .from('companies')
    .insert(newCompany)
    .select()
    .single();

  if (error) {
    console.error('Error in addCompany:', error);
    throw error;
  }
  return data;
}

export async function getContacts(companyId?: string, jobId?: string): Promise<Contact[]> {
  if (companyId) {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .eq('company_id', companyId);

    if (error) {
      console.error('Error in getContacts by companyId:', error);
      throw error;
    }
    return data || [];
  }

  if (jobId) {
    const companies = await getCompanies(jobId);
    const companyIds = companies.map(c => c.id);
    if (companyIds.length === 0) return [];

    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .in('company_id', companyIds);

    if (error) {
      console.error('Error in getContacts by jobId:', error);
      throw error;
    }
    return data || [];
  }

  const { data, error } = await supabase.from('contacts').select('*');
  if (error) {
    console.error('Error in getContacts:', error);
    throw error;
  }
  return data || [];
}

export async function getContactById(contactId: string): Promise<Contact | null> {
  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .eq('id', contactId)
    .maybeSingle();

  if (error) {
    console.error('Error in getContactById:', error);
    throw error;
  }
  return data;
}

export async function updateContact(contactId: string, updates: Partial<Contact>): Promise<Contact | null> {
  const { data, error } = await supabase
    .from('contacts')
    .update(updates)
    .eq('id', contactId)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error in updateContact:', error);
    throw error;
  }
  return data;
}

export async function addContact(contact: Omit<Contact, 'id' | 'created_at'>): Promise<Contact> {
  const newContact = {
    ...contact,
    id: crypto.randomUUID(),
  };

  const { data, error } = await supabase
    .from('contacts')
    .insert(newContact)
    .select()
    .single();

  if (error) {
    console.error('Error in addContact:', error);
    throw error;
  }
  return data;
}

export async function getAgentRuns(jobId: string): Promise<AgentRun[]> {
  const { data, error } = await supabase
    .from('agent_runs')
    .select('*')
    .eq('job_id', jobId);

  if (error) {
    console.error('Error in getAgentRuns:', error);
    throw error;
  }
  return data || [];
}

export async function setAgentRun(run: Omit<AgentRun, 'id' | 'started_at'>): Promise<AgentRun> {
  const { data: existing, error: findError } = await supabase
    .from('agent_runs')
    .select('*')
    .eq('job_id', run.job_id)
    .eq('agent_name', run.agent_name)
    .maybeSingle();

  if (findError) {
    console.error('Error in setAgentRun finding existing:', findError);
    throw findError;
  }

  if (existing) {
    const { data, error } = await supabase
      .from('agent_runs')
      .update({
        ...run,
        completed_at: run.status === 'completed' || run.status === 'failed' ? new Date().toISOString() : undefined
      })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) {
      console.error('Error in setAgentRun updating:', error);
      throw error;
    }
    return data;
  } else {
    const newRun = {
      ...run,
      id: crypto.randomUUID(),
      started_at: new Date().toISOString(),
      completed_at: run.status === 'completed' || run.status === 'failed' ? new Date().toISOString() : undefined
    };

    const { data, error } = await supabase
      .from('agent_runs')
      .insert(newRun)
      .select()
      .single();

    if (error) {
      console.error('Error in setAgentRun inserting:', error);
      throw error;
    }
    return data;
  }
}

export async function getExports(jobId?: string): Promise<ExportRecord[]> {
  let query = supabase.from('exports').select('*');
  if (jobId) {
    query = query.eq('job_id', jobId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error in getExports:', error);
    throw error;
  }
  return data || [];
}

export async function addExport(exportRecord: Omit<ExportRecord, 'id' | 'created_at'>): Promise<ExportRecord> {
  const newExport = {
    ...exportRecord,
    id: crypto.randomUUID(),
  };

  const { data, error } = await supabase
    .from('exports')
    .insert(newExport)
    .select()
    .single();

  if (error) {
    console.error('Error in addExport:', error);
    throw error;
  }
  return data;
}

export async function getSalesforceSyncLogs(jobId?: string): Promise<SalesforceSyncLog[]> {
  let query = supabase.from('salesforce_sync_logs').select('*');
  if (jobId) {
    query = query.eq('job_id', jobId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error in getSalesforceSyncLogs:', error);
    throw error;
  }
  return data || [];
}

export async function addSalesforceSyncLog(log: Omit<SalesforceSyncLog, 'id' | 'created_at'>): Promise<SalesforceSyncLog> {
  const newLog = {
    ...log,
    id: crypto.randomUUID(),
  };

  const { data, error } = await supabase
    .from('salesforce_sync_logs')
    .insert(newLog)
    .select()
    .single();

  if (error) {
    console.error('Error in addSalesforceSyncLog:', error);
    throw error;
  }
  return data;
}
