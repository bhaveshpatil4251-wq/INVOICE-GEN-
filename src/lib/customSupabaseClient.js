import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mazebxdxiwtytozeiyeh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hemVieGR4aXd0eXRvemVpeWVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ2NzY4NTMsImV4cCI6MjA4MDI1Mjg1M30.A0jGlv1QDqE-y3gk9GLw6q6vmoINbC_MAzsrX9dYaHo';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
