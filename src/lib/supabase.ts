import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://ztqipjzficpckzwfdqaq.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0cWlwanpmaWNwY2t6d2ZkcWFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3MzkzMTYsImV4cCI6MjA5NzMxNTMxNn0.1O7wp_vEo-NbVyaSCyDTXioYEB8qX0vMLXgru1_llpQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
