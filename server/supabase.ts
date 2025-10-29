import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please set SUPABASE_URL and SUPABASE_ANON_KEY.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function initializeTables() {
  const { error: contactsError } = await supabase.rpc('create_contacts_table', {});
  const { error: campaignsError } = await supabase.rpc('create_campaigns_table', {});
  const { error: interactionsError } = await supabase.rpc('create_email_interactions_table', {});
  const { error: activitiesError } = await supabase.rpc('create_activities_table', {});

  if (contactsError || campaignsError || interactionsError || activitiesError) {
    console.log('Tables may already exist or RPC functions not set up. Continuing...');
  }
}
