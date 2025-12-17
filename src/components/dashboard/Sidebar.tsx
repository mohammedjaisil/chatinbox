'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  MessageSquare,
  Settings,
  BarChart3,
  Globe,
  ChevronDown,
  Plus,
  Building2,
  Webhook
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Website } from '@/types/messaging';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useAdmin } from '@/components/providers/AdminProvider';

interface SidebarProps {
  websites: Website[];
  selectedChannel?: string | null; // Keep for compatibility if needed, but likely unused
  onSelectChannel?: (channelId: string | null) => void;
}

const navItems: { id: string; icon: any; label: string; badge?: number; href: string }[] = [
  { id: 'inbox', icon: MessageSquare, label: 'Inbox', href: '/' },
  { id: 'organizations', icon: Building2, label: 'Organizations', href: '/organizations' },
  { id: 'integrations', icon: Webhook, label: 'Integrations', href: '/integrations' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics', href: '#' },
  { id: 'settings', icon: Settings, label: 'Settings', href: '#' },
];

export const Sidebar = ({ websites }: SidebarProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedWebsiteId = searchParams.get('websiteId');
  const [websitesOpen, setWebsitesOpen] = useState(true);

  const { unreadCount } = useAdmin();

  return (
    <aside className="w-64 bg-sidebar flex flex-col h-screen border-r border-sidebar-border">
      {/* Organization Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Building2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-semibold text-sidebar-foreground truncate">Connect Inbox</h2>
            <p className="text-xs text-sidebar-foreground/60">Multi-Platform</p>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="p-2">
        {navItems.map((item) => {
          const badgeValue = item.id === 'inbox' ? unreadCount : item.badge;

          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                pathname === item.href
                  ? 'bg-sidebar-active text-primary-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-hover hover:text-sidebar-foreground'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="flex-1 text-left">{item.label}</span>
              {badgeValue ? (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-unread text-primary-foreground text-xs font-medium flex items-center justify-center">
                  {badgeValue}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="h-px bg-sidebar-border mx-4 my-2" />

      {/* Websites List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-2">
        <Collapsible open={websitesOpen} onOpenChange={setWebsitesOpen}>
          <CollapsibleTrigger asChild>
            <button className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider hover:text-sidebar-foreground/70">
              <span className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Websites
              </span>
              <ChevronDown className={cn(
                'w-4 h-4 transition-transform',
                websitesOpen && 'rotate-180'
              )} />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="space-y-0.5 mt-1">
              {websites.map((website) => (
                <Link
                  key={website.id}
                  href={`/?websiteId=${website.id}`}
                  className={cn(
                    'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ml-2',
                    selectedWebsiteId === website.id
                      ? 'bg-sidebar-hover text-sidebar-foreground font-medium'
                      : 'text-sidebar-foreground/60 hover:bg-sidebar-hover hover:text-sidebar-foreground'
                  )}
                >
                  <span className="w-2 h-2 rounded-full bg-primary/40" />
                  <span className="truncate">{website.name}</span>
                </Link>
              ))}
            </div>
            {/* Add Website Button */}
            <div className="px-2 mt-2">
              <Link href="/websites">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start pl-2 text-sidebar-foreground/50 hover:text-sidebar-foreground"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Website
                </Button>
              </Link>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      <div className="mt-auto p-4">
        {/* Footer content if needed */}
      </div>
    </aside>
  );
};
