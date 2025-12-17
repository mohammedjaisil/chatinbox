// Database types for Supabase
export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export type IntegrationType = 'whatsapp' | 'instagram' | 'facebook' | 'livechat';
export type IntegrationStatus = 'active' | 'inactive' | 'error';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
export type ConversationStatus = 'open' | 'closed' | 'pending';

export interface Database {
    public: {
        Tables: {
            organizations: {
                Row: {
                    id: string;
                    name: string;
                    slug: string;
                    logo_url: string | null;
                    settings: Json;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    slug: string;
                    logo_url?: string | null;
                    settings?: Json;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    slug?: string;
                    logo_url?: string | null;
                    settings?: Json;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            websites: {
                Row: {
                    id: string;
                    organization_id: string;
                    name: string;
                    domain: string;
                    widget_config: WidgetConfig;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    organization_id: string;
                    name: string;
                    domain: string;
                    widget_config?: WidgetConfig;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    organization_id?: string;
                    name?: string;
                    domain?: string;
                    widget_config?: WidgetConfig;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            integrations: {
                Row: {
                    id: string;
                    website_id: string;
                    type: IntegrationType;
                    status: IntegrationStatus;
                    config: Json;
                    credentials: Json;
                    last_sync_at: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    website_id: string;
                    type: IntegrationType;
                    status?: IntegrationStatus;
                    config?: Json;
                    credentials?: Json;
                    last_sync_at?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    website_id?: string;
                    type?: IntegrationType;
                    status?: IntegrationStatus;
                    config?: Json;
                    credentials?: Json;
                    last_sync_at?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            conversations: {
                Row: {
                    id: string;
                    website_id: string;
                    integration_id: string;
                    platform_conversation_id: string | null;
                    customer_name: string | null;
                    customer_email: string | null;
                    customer_phone: string | null;
                    customer_avatar_url: string | null;
                    status: string;
                    last_message_at: string;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    website_id: string;
                    integration_id: string;
                    platform_conversation_id?: string | null;
                    customer_name?: string | null;
                    customer_email?: string | null;
                    customer_phone?: string | null;
                    customer_avatar_url?: string | null;
                    status?: string;
                    last_message_at?: string;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    website_id?: string;
                    integration_id?: string;
                    platform_conversation_id?: string | null;
                    customer_name?: string | null;
                    customer_email?: string | null;
                    customer_phone?: string | null;
                    customer_avatar_url?: string | null;
                    status?: string;
                    last_message_at?: string;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            messages: {
                Row: {
                    id: string;
                    conversation_id: string;
                    platform_message_id: string | null;
                    content: string;
                    content_type: string;
                    media_url: string | null;
                    is_outbound: boolean;
                    status: MessageStatus;
                    sender_name: string | null;
                    sender_id: string | null;
                    metadata: Json;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    conversation_id: string;
                    platform_message_id?: string | null;
                    content: string;
                    content_type?: string;
                    media_url?: string | null;
                    is_outbound?: boolean;
                    status?: MessageStatus;
                    sender_name?: string | null;
                    sender_id?: string | null;
                    metadata?: Json;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    conversation_id?: string;
                    platform_message_id?: string | null;
                    content?: string;
                    content_type?: string;
                    media_url?: string | null;
                    is_outbound?: boolean;
                    status?: MessageStatus;
                    sender_name?: string | null;
                    sender_id?: string | null;
                    metadata?: Json;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            users: {
                Row: {
                    id: string;
                    organization_id: string;
                    email: string;
                    full_name: string;
                    avatar_url: string | null;
                    role: string;
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    organization_id: string;
                    email: string;
                    full_name: string;
                    avatar_url?: string | null;
                    role?: string;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    organization_id?: string;
                    email?: string;
                    full_name?: string;
                    avatar_url?: string | null;
                    role?: string;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
            };
        };
    };
}

// Application-level types
export interface Organization {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    settings: Record<string, any>;
    created_at: string;
    updated_at: string;
}

export interface Website {
    id: string;
    organization_id: string;
    name: string;
    domain: string;
    widget_config: WidgetConfig;
    created_at: string;
    updated_at: string;
}

export interface WidgetConfig {
    primaryColor: string;
    position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    welcomeMessage: string;
    placeholderText: string;
    showAvatar: boolean;
    avatarUrl?: string;
}

export interface Integration {
    id: string;
    website_id: string;
    type: IntegrationType;
    status: IntegrationStatus;
    config: Record<string, any>;
    credentials: Record<string, any>;
    last_sync_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface Conversation {
    id: string;
    website_id: string;
    integration_id: string;
    platform_conversation_id: string | null;
    customer_name: string | null;
    customer_email: string | null;
    customer_phone: string | null;
    customer_avatar_url: string | null;
    status: string;
    last_message_at: string;
    created_at: string;
    updated_at: string;
}

export interface Message {
    id: string;
    conversation_id: string;
    platform_message_id: string | null;
    content: string;
    content_type: string;
    media_url: string | null;
    is_outbound: boolean;
    status: MessageStatus;
    sender_name: string | null;
    sender_id: string | null;
    metadata: Record<string, any>;
    created_at: string;
    updated_at: string;
}

export interface User {
    id: string;
    organization_id: string;
    email: string;
    full_name: string;
    avatar_url: string | null;
    role: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

// Extended types with relations
export interface ConversationWithDetails extends Conversation {
    integration?: Integration;
    website?: Website;
    last_message?: Message;
    unread_count?: number;
}

export interface MessageWithSender extends Message {
    sender?: User;
}
