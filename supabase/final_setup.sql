-- REQUIRED FOR LIVE CHAT & REALTIME UPDATES

-- 1. Enable Realtime safely (checks if already enabled)
DO $$
BEGIN
    IF NOT EXISTS (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'messages') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE messages;
    END IF;
    IF NOT EXISTS (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'conversations') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE conversations;
    END IF;
END $$;

-- 2. Ensure conversations table has customer details columns
alter table conversations 
add column if not exists customer_name text,
add column if not exists customer_email text,
add column if not exists customer_phone text;

-- 3. Create index for faster dashboard loading
create index if not exists idx_conversations_website_id on conversations(website_id);
create index if not exists idx_messages_conversation_id on messages(conversation_id);
