export type ChannelType = 'whatsapp' | 'instagram' | 'messenger' | 'livechat';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

export type ConversationStatus = 'open' | 'closed' | 'pending';

export type UserRole = 'owner' | 'admin' | 'agent';

export type UserStatus = 'online' | 'away' | 'offline';

export interface Organization {
  id: string;
  name: string;
  logo?: string;
  createdAt: Date;
}

export interface Website {
  id: string;
  organizationId: string;
  name: string;
  domain: string;
  channels: Channel[];
}

export interface Channel {
  id: string;
  websiteId: string;
  type: ChannelType;
  name: string;
  isConnected: boolean;
  config?: Record<string, unknown>;
}

export interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  metadata?: Record<string, unknown>;
}

export interface Conversation {
  id: string;
  channelId: string;
  channelType: ChannelType;
  contact: Contact;
  status: ConversationStatus;
  assignedAgentId?: string;
  lastMessage?: Message;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  content: string;
  contentType: 'text' | 'image' | 'file' | 'audio' | 'video';
  isOutbound: boolean;
  status: MessageStatus;
  senderId: string;
  senderName: string;
  createdAt: Date;
  metadata?: Record<string, unknown>;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  organizationId: string;
}
