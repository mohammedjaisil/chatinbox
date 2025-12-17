import { useState } from 'react';
import { Search, Filter, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Conversation } from '@/types/messaging';
import { ChannelIcon, getChannelColor, getChannelBgColor } from './ChannelIcon';
import { Input } from '@/components/ui/input';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversation: string | null;
  onSelectConversation: (id: string) => void;
}

export const ConversationList = ({
  conversations,
  selectedConversation,
  onSelectConversation,
}: ConversationListProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'assigned'>('all');

  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch = conv.contact.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = 
      filter === 'all' ||
      (filter === 'unread' && conv.unreadCount > 0) ||
      (filter === 'assigned' && conv.assignedAgentId);
    return matchesSearch && matchesFilter;
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="w-80 bg-card border-r border-border flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-foreground">Conversations</h2>
          <button className="p-1.5 rounded-md hover:bg-muted text-muted-foreground">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-muted/50 border-0 focus-visible:ring-1"
          />
        </div>
        {/* Filter Tabs */}
        <div className="flex gap-1 mt-3">
          {(['all', 'unread', 'assigned'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium transition-colors capitalize',
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filteredConversations.map((conversation) => (
          <button
            key={conversation.id}
            onClick={() => onSelectConversation(conversation.id)}
            className={cn(
              'w-full p-3 flex gap-3 text-left transition-colors border-b border-border/50 animate-fade-in',
              selectedConversation === conversation.id
                ? 'bg-primary/5 border-l-2 border-l-primary'
                : 'hover:bg-muted/50'
            )}
          >
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-muted text-muted-foreground text-sm font-medium">
                  {getInitials(conversation.contact.name)}
                </AvatarFallback>
              </Avatar>
              <div className={cn(
                'absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center',
                getChannelBgColor(conversation.channelType)
              )}>
                <ChannelIcon 
                  type={conversation.channelType} 
                  size="sm" 
                  className={cn('w-3 h-3', getChannelColor(conversation.channelType))} 
                />
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className={cn(
                  'text-sm truncate',
                  conversation.unreadCount > 0 ? 'font-semibold text-foreground' : 'font-medium text-foreground/90'
                )}>
                  {conversation.contact.name}
                </span>
                <span className="text-xs text-muted-foreground flex-shrink-0">
                  {formatDistanceToNow(conversation.updatedAt, { addSuffix: false })}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <p className={cn(
                  'text-sm truncate',
                  conversation.unreadCount > 0 ? 'text-foreground/80' : 'text-muted-foreground'
                )}>
                  {conversation.lastMessage?.isOutbound && (
                    <span className="text-muted-foreground">You: </span>
                  )}
                  {conversation.lastMessage?.content}
                </p>
                {conversation.unreadCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium flex items-center justify-center flex-shrink-0">
                    {conversation.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}

        {filteredConversations.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-muted-foreground text-sm">No conversations found</p>
          </div>
        )}
      </div>
    </div>
  );
};
