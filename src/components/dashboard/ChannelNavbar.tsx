'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Channel } from '@/types/messaging';
import { ChannelIcon, getChannelColor } from './ChannelIcon';
import { MessageSquare } from 'lucide-react';

interface ChannelNavbarProps {
    channels: Channel[];
    websiteId: string;
}

export const ChannelNavbar = ({ channels, websiteId }: ChannelNavbarProps) => {
    const searchParams = useSearchParams();
    const selectedChannel = searchParams.get('channel');

    return (
        <div className="flex items-center gap-2 p-2 border-b bg-background overflow-x-auto">
            <Link
                href={`/?websiteId=${websiteId}`} // Clear channel param
                className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border',
                    !selectedChannel
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground hover:bg-muted border-transparent'
                )}
            >
                <MessageSquare className="w-4 h-4" />
                <span>All Channels</span>
            </Link>

            {channels.map((channel) => (
                <Link
                    key={channel.id}
                    href={`/?websiteId=${websiteId}&channel=${channel.id}`}
                    className={cn(
                        'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border whitespace-nowrap',
                        selectedChannel === channel.id
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background text-muted-foreground hover:bg-muted border-transparent'
                    )}
                >
                    <ChannelIcon
                        type={channel.type}
                        size="sm"
                        className={cn(
                            selectedChannel === channel.id ? "text-primary-foreground" : getChannelColor(channel.type)
                        )}
                    />
                    <span>{channel.name}</span>
                </Link>
            ))}
        </div>
    );
};
