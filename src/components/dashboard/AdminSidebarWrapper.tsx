'use client';

import { Sidebar } from './Sidebar';
import { useRouter, useSearchParams } from 'next/navigation';
import { Website } from '@/types/messaging';

interface AdminSidebarWrapperProps {
    websites: Website[];
}

export function AdminSidebarWrapper({ websites }: AdminSidebarWrapperProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const selectedChannel = searchParams.get('channel');

    const handleSelectChannel = (channelId: string | null) => {
        if (channelId) {
            router.push(`/?channel=${channelId}`);
        } else {
            router.push('/');
        }
    };

    return (
        <Sidebar
            websites={websites}
            selectedChannel={selectedChannel}
            onSelectChannel={handleSelectChannel}
        />
    );
}
