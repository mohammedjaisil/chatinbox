'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { ConversationList } from './ConversationList';
import { ChatWindow } from './ChatWindow';
import { ChannelNavbar } from './ChannelNavbar';
import { useAdmin } from '@/components/providers/AdminProvider';
import { Message, Conversation } from '@/types/messaging';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export const Dashboard = () => {
  const { websites } = useAdmin();
  const searchParams = useSearchParams();
  const websiteId = searchParams.get('websiteId');
  const selectedChannel = searchParams.get('channel');

  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [loading, setLoading] = useState(false);

  // Find active website
  const selectedWebsite = useMemo(() => {
    if (websiteId) {
      return websites.find(w => w.id === websiteId);
    }
    return websites.length > 0 ? websites[0] : null;
  }, [websites, websiteId]);

  // Fetch Conversations
  useEffect(() => {
    if (!selectedWebsite) return;

    const fetchConversations = async () => {
      setLoading(true);
      const { data: convData, error } = await supabase
        .from('conversations')
        .select(`
                  *,
                  last_message:messages(
                      content,
                      created_at,
                      status
                  )
              `)
        .eq('website_id', selectedWebsite.id)
        .order('last_message_at', { ascending: false });

      if (error) {
        console.error('Error fetching conversations:', error);
        toast.error('Failed to load conversations');
      } else {
        // Fetch unread counts
        const convIds = convData.map((c: any) => c.id);
        const { data: unreadData } = await supabase
          .from('messages')
          .select('conversation_id')
          .in('conversation_id', convIds)
          .eq('is_outbound', false)
          .neq('status', 'read');

        const unreadCounts: Record<string, number> = {};
        if (unreadData) {
          unreadData.forEach((m: any) => {
            unreadCounts[m.conversation_id] = (unreadCounts[m.conversation_id] || 0) + 1;
          });
        }

        const mappedConversations: Conversation[] = convData.map((conv: any) => ({
          id: conv.id,
          channelId: conv.integration_id,
          channelType: 'livechat',
          contact: {
            id: conv.id,
            name: conv.customer_name || 'Visitor',
            email: conv.customer_email,
            phone: conv.customer_phone
          },
          status: conv.status as any,
          unreadCount: unreadCounts[conv.id] || 0,
          createdAt: new Date(conv.created_at),
          updatedAt: new Date(conv.updated_at),
          lastMessage: conv.last_message?.[0] ? {
            content: conv.last_message[0].content,
            createdAt: new Date(conv.last_message[0].created_at),
            status: conv.last_message[0].status
          } as any : undefined
        }));
        setConversations(mappedConversations);
      }
      setLoading(false);
    };

    fetchConversations();

    // Realtime subscription for new conversations and message updates
    const subscription = supabase
      .channel(`dashboard:${selectedWebsite.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'conversations',
        filter: `website_id=eq.${selectedWebsite.id}`
      }, () => {
        fetchConversations();
      })
      // Listen to messages to update unread counts
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages'
      }, (payload: any) => {
        if (payload.new.conversation_id) {
          fetchConversations();
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [selectedWebsite]);

  // Fetch Messages when conversation selected
  useEffect(() => {
    if (!selectedConversationId) return;

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', selectedConversationId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error);
      } else {
        const mappedMessages: Message[] = data.map((msg: any) => ({
          id: msg.id,
          conversationId: msg.conversation_id,
          content: msg.content,
          contentType: msg.content_type,
          isOutbound: msg.is_outbound,
          status: msg.status,
          senderId: msg.sender_id || 'system',
          senderName: msg.sender_name || 'System',
          createdAt: new Date(msg.created_at),
        }));
        setMessages(prev => ({
          ...prev,
          [selectedConversationId]: mappedMessages
        }));
      }
    };

    fetchMessages();

    // Subscribe to new messages
    const subscription = supabase
      .channel(`conversation:${selectedConversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${selectedConversationId}`
      }, (payload: any) => {
        const newMsg = payload.new;
        setMessages(prev => {
          const currentMessages = prev[selectedConversationId] || [];
          if (currentMessages.some(m => m.id === newMsg.id)) {
            return prev;
          }

          // Play sound for incoming messages
          if (!newMsg.is_outbound) {
            try {
              const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
              audio.volume = 0.5;
              audio.play().catch(e => console.log('Audio play failed', e));
            } catch (err) {
              console.error('Audio setup failed', err);
            }
          }

          const mappedMsg: Message = {
            id: newMsg.id,
            conversationId: newMsg.conversation_id,
            content: newMsg.content,
            contentType: newMsg.content_type,
            isOutbound: newMsg.is_outbound,
            status: newMsg.status,
            senderId: newMsg.sender_id || 'system',
            senderName: newMsg.sender_name || 'System',
            createdAt: new Date(newMsg.created_at),
          };

          return {
            ...prev,
            [selectedConversationId]: [...currentMessages, mappedMsg]
          };
        });
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };

  }, [selectedConversationId]);

  const filteredConversations = useMemo(() => {
    let filtered = conversations;

    if (selectedChannel) {
      filtered = filtered.filter((c) => c.channelId === selectedChannel);
    }

    return filtered;
  }, [conversations, selectedChannel, selectedWebsite]);


  const selectedConversation = conversations.find((c) => c.id === selectedConversationId) || null;
  const currentMessages = selectedConversationId ? messages[selectedConversationId] || [] : [];

  const handleSelectConversation = async (convId: string) => {
    setSelectedConversationId(convId);

    // Mark messages as read
    setConversations(prev => prev.map(c => c.id === convId ? { ...c, unreadCount: 0 } : c));

    await supabase
      .from('messages')
      .update({ status: 'read' })
      .eq('conversation_id', convId)
      .eq('is_outbound', false)
      .neq('status', 'read');
  };

  const handleSendMessage = async (content: string) => {
    if (!selectedConversationId) return;

    // Optimistic update
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg: Message = {
      id: tempId,
      conversationId: selectedConversationId,
      content,
      contentType: 'text',
      isOutbound: true, // Agent sending
      status: 'sending',
      senderId: 'agent', // TODO: Get real agent ID
      senderName: 'Agent',
      createdAt: new Date(),
    };

    setMessages(prev => ({
      ...prev,
      [selectedConversationId]: [...(prev[selectedConversationId] || []), optimisticMsg]
    }));

    try {
      const messagePayload: any = {
        conversation_id: selectedConversationId,
        content,
        content_type: 'text',
        is_outbound: true,
        status: 'sent',
      };

      const { data: rawData, error } = await supabase
        .from('messages')
        .insert(messagePayload)
        .select()
        .single();

      const data = rawData as any;

      if (error) throw error;

      // Replace temp with real
      setMessages(prev => {
        const currentMessages = prev[selectedConversationId] || [];
        const realMessageExists = currentMessages.some(m => m.id === data.id);

        if (realMessageExists) {
          return {
            ...prev,
            [selectedConversationId]: currentMessages.filter(m => m.id !== tempId)
          };
        }

        return {
          ...prev,
          [selectedConversationId]: currentMessages.map(m =>
            m.id === tempId ? {
              id: data.id,
              conversationId: data.conversation_id,
              content: data.content,
              contentType: data.content_type,
              isOutbound: data.is_outbound,
              status: data.status,
              senderId: data.sender_id,
              senderName: data.sender_name,
              createdAt: new Date(data.created_at),
              metadata: {},
              mediaUrl: null,
              platformMessageId: null
            } as Message : m
          )
        };
      });

    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      setMessages(prev => ({
        ...prev,
        [selectedConversationId]: prev[selectedConversationId].filter(m => m.id !== tempId)
      }));
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-hidden">
      {selectedWebsite && (
        <ChannelNavbar
          channels={selectedWebsite.channels}
          websiteId={selectedWebsite.id}
        />
      )}
      <div className="flex flex-1 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center w-full h-full text-muted-foreground">
            Loading conversations...
          </div>
        ) : (
          <ConversationList
            conversations={filteredConversations}
            selectedConversation={selectedConversationId}
            onSelectConversation={handleSelectConversation}
          />
        )}
        <ChatWindow
          conversation={selectedConversation}
          messages={currentMessages}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
};
