const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ztqipjzficpckzwfdqaq.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0cWlwanpmaWNwY2t6d2ZkcWFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3MzkzMTYsImV4cCI6MjA5NzMxNTMxNn0.1O7wp_vEo-NbVyaSCyDTXioYEB8qX0vMLXgru1_llpQ';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  console.log('Testing research_jobs insertion...');
  const newJob = {
    id: `job-${Math.random().toString(36).substring(2, 11)}`,
    project_id: 'proj-1',
    prompt: 'Find companies in Ontario',
    status: 'pending',
    progress: 0,
    total_companies_found: 0,
    total_contacts_found: 0,
  };

  const { data, error } = await supabase
    .from('research_jobs')
    .insert(newJob)
    .select();

  if (error) {
    console.error('Insert failed details:', error);
    
    // Check if projects exist
    const { data: projects, error: projError } = await supabase.from('projects').select('*');
    console.log('Existing projects:', projects, projError);
    
    process.exit(1);
  }
  
  console.log('Insert succeeded:', data);
  process.exit(0);
}

run();
