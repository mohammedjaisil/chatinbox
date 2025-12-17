'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, X, Send, Minus, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { Message } from '@/types/messaging';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// Helper to adjust color brightness
const adjustColor = (color: string, amount: number) => {
    let useColor = color;
    if (useColor.length === 4) {
        useColor = '#' + useColor[1] + useColor[1] + useColor[2] + useColor[2] + useColor[3] + useColor[3];
    }
    const num = parseInt(useColor.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x00FF) + amount));
    // Correct bit shifting for RGB
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Helper to determine text color (black/white) based on background
const getContrastColor = (hexColor: string) => {
    // If invalid, default to white
    if (!hexColor || !hexColor.startsWith('#')) return '#ffffff';

    let color = hexColor;
    if (color.length === 4) {
        color = '#' + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
    }

    const r = parseInt(color.substr(1, 2), 16);
    const g = parseInt(color.substr(3, 2), 16);
    const b = parseInt(color.substr(5, 2), 16);

    // YIQ equation
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#ffffff';
}

export const ChatWidget = ({ websiteId }: { websiteId: string }) => {
    // Default to open
    const [isOpen, setIsOpen] = useState(true);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [visitorId, setVisitorId] = useState<string | null>(null);
    const [config, setConfig] = useState<any>(null);
    const [isConfigLoaded, setIsConfigLoaded] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen, scrollToBottom]);

    // Fetch Widget Config & Subscribe to Updates
    useEffect(() => {
        const fetchConfig = async () => {
            const { data } = await supabase
                .from('websites')
                .select('widget_config')
                .eq('id', websiteId)
                .single();

            const website = data as any;
            if (website?.widget_config) {
                setConfig(website.widget_config);
            }
            setIsConfigLoaded(true);
        };
        fetchConfig();

        // Subscribe to real-time config changes
        const channel = supabase.channel(`widget-config-${websiteId}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'websites',
                    filter: `id=eq.${websiteId}`
                },
                (payload: any) => {
                    if (payload.new && payload.new.widget_config) {
                        setConfig((prev: any) => ({
                            ...prev,
                            ...payload.new.widget_config
                        }));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [websiteId]);

    // Notify parent window about size changes
    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.parent.postMessage({
                type: 'resize',
                isOpen: isOpen
            }, '*');
        }
    }, [isOpen]);

    const [showPreChatForm, setShowPreChatForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '' });

    // Initialize visitor/conversation
    useEffect(() => {
        const storedVisitorId = localStorage.getItem(`visitor_id_${websiteId}`);
        const storedConvId = localStorage.getItem(`conv_id_${websiteId}`);

        if (storedConvId) {
            setConversationId(storedConvId);
            setVisitorId(storedVisitorId);
            fetchMessages(storedConvId);
            subscribeToMessages(storedConvId);
        } else {
            // New visitor
            setShowPreChatForm(true);
        }
    }, [websiteId]);

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Validation?
        if (!formData.name.trim() || !formData.email.trim()) return;

        // Create conversation now with details
        try {
            const IntegrationsResponse = await supabase
                .from('integrations')
                .select('id')
                .eq('website_id', websiteId)
                .eq('type', 'livechat')
                .single();

            const integrations = IntegrationsResponse.data as any;
            if (!integrations) throw new Error('Live chat not configured');

            const conversationPayload: any = {
                website_id: websiteId,
                integration_id: integrations.id,
                status: 'open',
                customer_name: formData.name,
                customer_email: formData.email,
                last_message_at: new Date().toISOString()
            };

            const ConvResponse = await supabase
                .from('conversations')
                .insert(conversationPayload)
                .select()
                .single();

            const conv = ConvResponse.data as any;
            if (ConvResponse.error) throw ConvResponse.error;

            setConversationId(conv.id);
            setVisitorId(conv.id);
            localStorage.setItem(`conv_id_${websiteId}`, conv.id);
            localStorage.setItem(`visitor_id_${websiteId}`, conv.id);

            subscribeToMessages(conv.id);
            setShowPreChatForm(false);

        } catch (err) {
            console.error(err);
            toast.error('Failed to start chat');
        }
    };

    const fetchMessages = async (convId: string) => {
        const { data } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', convId)
            .order('created_at', { ascending: true });

        if (data) {
            const mapped: Message[] = data.map((m: any) => ({
                id: m.id,
                conversationId: m.conversation_id,
                content: m.content,
                contentType: m.content_type || 'text',
                isOutbound: m.is_outbound,
                status: m.status,
                senderId: m.sender_id || 'system',
                senderName: m.sender_name || 'System',
                createdAt: new Date(m.created_at)
            }));
            setMessages(mapped);
        }
    };

    const subscribeToMessages = (convId: string) => {
        supabase.channel(`public:messages:${convId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `conversation_id=eq.${convId}`
            }, (payload: any) => {
                const newMsg = payload.new;
                const mapped: Message = {
                    id: newMsg.id,
                    conversationId: newMsg.conversation_id,
                    content: newMsg.content,
                    contentType: newMsg.content_type || 'text',
                    isOutbound: newMsg.is_outbound,
                    status: newMsg.status,
                    senderId: newMsg.sender_id || 'system',
                    senderName: newMsg.sender_name || 'System',
                    createdAt: new Date(newMsg.created_at)
                };

                setMessages(prev => {
                    if (prev.some(m => m.id === mapped.id)) return prev;
                    if (mapped.isOutbound) {
                        const audio = new Audio('/notification.mp3');
                        audio.play().catch(() => { });
                    }
                    return [...prev, mapped];
                });
            })
            .subscribe();
    };

    const handleSendMessage = async () => {
        if (!inputValue.trim() || !conversationId) return;

        const content = inputValue.trim();
        setInputValue('');

        const tempId = `temp-${Date.now()}`;

        const optimisticMsg: Message = {
            id: tempId,
            conversationId: conversationId,
            content,
            contentType: 'text',
            isOutbound: false,
            status: 'sending',
            senderId: visitorId || 'visitor',
            senderName: formData.name || 'You',
            createdAt: new Date()
        };
        setMessages(prev => [...prev, optimisticMsg]);

        try {
            const messagePayload: any = {
                conversation_id: conversationId,
                content,
                content_type: 'text',
                is_outbound: false,
                status: 'sent',
                sender_name: formData.name || 'Visitor'
            };

            const MsgResponse = await supabase
                .from('messages')
                .insert(messagePayload)
                .select()
                .single();

            const msgData = MsgResponse.data as any;
            if (MsgResponse.error) throw MsgResponse.error;

            setMessages(prev => prev.map(m => m.id === tempId ? {
                ...m,
                id: msgData.id,
                createdAt: new Date(msgData.created_at),
                status: 'sent'
            } as Message : m));
        } catch (error) {
            console.error('Error sending:', error);
            toast.error('Failed to send');
        }
    };

    if (!isConfigLoaded) return null;

    if (!isConfigLoaded) return null;

    const primaryColor = config?.primaryColor || '#000000';
    const launcherColor = config?.launcherColor || primaryColor;
    const textColor = getContrastColor(primaryColor);
    const welcomeMessage = config?.welcomeMessage || 'Hi! How can we help you today?';
    const placeholderText = config?.placeholderText || 'Type a message...';

    return (
        <div className={cn(
            "fixed bottom-4 right-4 flex flex-col items-end z-50 font-sans",
            isOpen ? "h-[500px] w-[380px]" : "h-auto w-auto"
        )}>
            {isOpen && (
                <Card className="w-full h-full flex flex-col shadow-2xl border-0 overflow-hidden animate-in slide-in-from-bottom-5 duration-300 rounded-2xl">
                    {/* Header */}
                    <div
                        className="p-4 rounded-t-xl flex items-center justify-between shadow-sm relative overflow-hidden"
                        style={{
                            background: `linear-gradient(135deg, ${primaryColor} 0%, ${adjustColor(primaryColor, -20)} 100%)`,
                            color: textColor
                        }}
                    >
                        {/* Decorative circles */}
                        <div className="absolute -top-4 -right-4 w-16 h-16 bg-white opacity-10 rounded-full" />
                        <div className="absolute top-2 left-10 w-6 h-6 bg-white opacity-5 rounded-full" />

                        <div className="flex items-center gap-3 relative z-10">
                            <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm pt-0.5">
                                    <Bot size={20} style={{ color: textColor }} />
                                </div>
                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white/20 rounded-full" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg leading-tight">
                                    {config?.headerText || 'Chat with us'}
                                </h3>
                                {config?.subtitleText && (
                                    <p className="text-xs opacity-80 font-medium">
                                        {config.subtitleText}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-1 z-10">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full hover:bg-white/20 transition-colors"
                                style={{ color: textColor }}
                                onClick={() => setIsOpen(false)}
                                title="Minimize"
                            >
                                <Minus size={18} />
                            </Button>
                        </div>
                    </div>
                    {showPreChatForm ? (
                        <div className="flex-1 p-6 bg-slate-50 flex flex-col justify-center gap-4">
                            <div className="text-center mb-4">
                                <h3 className="font-semibold text-lg text-slate-800">Welcome!</h3>
                                <p className="text-sm text-muted-foreground">Please fill in your details to start chatting.</p>
                            </div>
                            <form onSubmit={handleFormSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700">Name</label>
                                    <Input
                                        required
                                        placeholder="John Doe"
                                        value={formData.name}
                                        onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                        className="bg-white border-slate-200"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700">Email</label>
                                    <Input
                                        required
                                        type="email"
                                        placeholder="john@example.com"
                                        value={formData.email}
                                        onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                        className="bg-white border-slate-200"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full mt-4 text-white shadow-lg hover:shadow-xl transition-all"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    Start Chat
                                </Button>
                            </form>
                        </div>
                    ) : (
                        <>
                            {/* Chat Area */}
                            <div className="flex-1 flex flex-col bg-slate-50 relative overflow-hidden">
                                <div className="p-3 shadow-sm z-10 bg-white/80 backdrop-blur-sm border-b border-slate-100 flex items-center justify-center">
                                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                                        Today
                                    </p>
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin flex flex-col">
                                    {messages.length === 0 && (
                                        <div className="text-center space-y-3 mt-8 animate-in fade-in duration-700">
                                            <div
                                                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center shadow-lg"
                                                style={{ backgroundColor: primaryColor }}
                                            >
                                                <Bot className="h-6 w-6 text-white" />
                                            </div>
                                            <div className="bg-white p-4 rounded-xl shadow-sm text-sm text-muted-foreground max-w-[80%] mx-auto border border-slate-100">
                                                {welcomeMessage}
                                            </div>
                                        </div>
                                    )}
                                    {messages.map((m, i) => {
                                        const isVisitor = !m.isOutbound;
                                        return (
                                            <div key={m.id} className={cn(
                                                "flex w-full animate-in slide-in-from-bottom-2 duration-300",
                                                isVisitor ? "justify-end" : "justify-start"
                                            )}>
                                                <div className={cn(
                                                    "max-w-[85%] px-4 py-3 text-sm shadow-sm",
                                                    isVisitor
                                                        ? "rounded-2xl rounded-tr-sm"
                                                        : "bg-white text-slate-800 border border-slate-100 rounded-2xl rounded-tl-sm"
                                                )}
                                                    style={isVisitor ? {
                                                        backgroundColor: primaryColor,
                                                        color: textColor
                                                    } : {}}
                                                >
                                                    {m.content}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Input Area */}
                                <div className="p-4 bg-white border-t border-slate-100">
                                    <form
                                        className="relative flex items-center gap-2"
                                        onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                                    >
                                        <Input
                                            value={inputValue}
                                            onChange={(e) => setInputValue(e.target.value)}
                                            placeholder={placeholderText}
                                            className="pr-12 py-6 rounded-full border-slate-200 focus-visible:ring-1 focus-visible:ring-offset-0 bg-slate-50 focus:bg-white transition-all shadow-inner"
                                            style={{ '--ring': primaryColor } as any}
                                        />
                                        <Button
                                            size="icon"
                                            type="submit"
                                            className="absolute right-1.5 h-9 w-9 rounded-full shadow-sm transition-transform hover:scale-105 active:scale-95"
                                            style={{ backgroundColor: primaryColor }}
                                            disabled={!inputValue.trim()}
                                        >
                                            <Send className="h-4 w-4 text-white" />
                                        </Button>
                                    </form>
                                    <div className="text-center mt-2">
                                        <span className="text-[10px] text-muted-foreground/60 flex items-center justify-center gap-1">
                                            Powered by <span className="font-semibold text-muted-foreground/80">ConnectInbox</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </Card>
            )}

            {!isOpen && (
                <Button
                    onClick={() => setIsOpen(true)}
                    className="h-14 w-14 rounded-full shadow-xl hover:scale-110 transition-transform duration-300 flex items-center justify-center"
                    style={{ backgroundColor: launcherColor }}
                >
                    <MessageCircle className="h-7 w-7 text-white" />
                </Button>
            )}
        </div>
    );
};
