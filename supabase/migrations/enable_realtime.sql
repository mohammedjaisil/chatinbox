-- Enable Realtime for messages and conversations tables
begin;
  -- Check if publication exists (default in Supabase is supabase_realtime)
  -- Add tables to the publication
  alter publication supabase_realtime add table messages;
  alter publication supabase_realtime add table conversations;
commit;
