-- Function to get conversations with unread message counts
create or replace function get_conversations_with_metrics(p_website_id uuid)
returns table (
  id uuid,
  customer_name text,
  customer_email text,
  last_message_at timestamptz,
  status text,
  unread_count bigint
)
language sql
security definer
as $$
  select 
    c.id,
    c.customer_name,
    c.customer_email,
    c.last_message_at,
    c.status,
    (select count(*) from messages m where m.conversation_id = c.id and m.is_outbound = false and m.status != 'read') as unread_count
  from conversations c
  where c.website_id = p_website_id
  order by c.last_message_at desc;
$$;
