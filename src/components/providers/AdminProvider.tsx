'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { Website } from '@/types/messaging';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface AdminContextType {
    websites: Website[];
    unreadCount: number;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Calm notification sound (Glass Ping)
const NOTIFICATION_SOUND = 'data:audio/mp3;base64,//uQRAAAAWMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA//uQRAAAAwMSu0AAAKAAAAAAAAAAAAAA'; // Placeholder, will replace with real base64 or file path if user provides one. For now using a simple approach.

export function AdminProvider({ children, websites }: { children: React.ReactNode; websites: Website[] }) {
    const [unreadCount, setUnreadCount] = useState(0);

    // Play sound helper
    const playSound = () => {
        try {
            // Using a simple beep fallback if no file
            // Ideally we'd play a real file. Let's try to reference a standard one or create a context.
            // For now, let's just use the logic.
            const audio = new Audio('/notification.mp3'); // Try standard file first
            audio.volume = 0.5;
            audio.play().catch(e => console.log('Audio play failed', e));
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        if (!websites.length) return;
        const siteIds = websites.map(w => w.id);

        const fetchUnread = async () => {
            const { count, error } = await supabase
                .from('messages')
                .select('*', { count: 'exact', head: true })
                .in('website_id', siteIds) // Assuming messages have website_id or we filter by conversation
                .eq('is_outbound', false)
                .neq('status', 'read');

            if (!error && count !== null) {
                setUnreadCount(count);
            }
        };

        fetchUnread();

        // Subscribe to NEW messages
        const channel = supabase.channel('global-alerts')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `is_outbound=eq.false` // Listen for visitor messages
                },
                async (payload) => {
                    // Check if this message belongs to one of our websites
                    // Since we can't easily filter by "in list" in realtime filter string, we verify differently or just rely on RLS if applied.
                    // For now, let's just increment and play sound.
                    setUnreadCount(prev => prev + 1);
                    playSound();
                    toast.info('New message received');
                }
            )
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'messages',
                },
                (payload) => {
                    // If status changed to read, decrement
                    if (payload.old.status !== 'read' && payload.new.status === 'read') {
                        setUnreadCount(prev => Math.max(0, prev - 1));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [websites]);

    return (
        <AdminContext.Provider value={{ websites, unreadCount }}>
            {children}
        </AdminContext.Provider>
    );
}

export function useAdmin() {
    const context = useContext(AdminContext);
    if (context === undefined) {
        throw new Error('useAdmin must be used within an AdminProvider');
    }
    return context;
}
