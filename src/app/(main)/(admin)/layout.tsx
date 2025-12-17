import { createClient } from '@/lib/supabase/server';
import { AdminSidebarWrapper } from '@/components/dashboard/AdminSidebarWrapper';
import { redirect } from 'next/navigation';
import { ChannelType, Website } from '@/types/messaging';
import { AdminProvider } from '@/components/providers/AdminProvider';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch all organizations the user is part of
    const { data: orgs } = await supabase
        .from('organizations')
        .select('id');

    const orgIds = orgs?.map((o: { id: string }) => o.id) || [];

    let websites: Website[] = [];

    if (orgIds.length > 0) {
        // Fetch websites for these orgs
        const { data: dbWebsites } = await supabase
            .from('websites')
            .select('*, integrations(*)')
            .in('organization_id', orgIds);

        if (dbWebsites) {
            // Transform to UI types
            websites = dbWebsites.map((site: any) => {
                // Filter and map integrations to channels
                const channels = (site.integrations as any[])
                    ?.filter((integration: any) => integration.status === 'active')
                    .map((integration: any) => ({
                        id: integration.id,
                        websiteId: site.id,
                        type: integration.type as ChannelType,
                        name: formatChannelName(integration.type),
                        isConnected: true,
                        config: integration.config
                    })) || [];

                return {
                    id: site.id,
                    organizationId: site.organization_id,
                    name: site.name,
                    domain: site.domain,
                    channels: channels
                };
            });
        }
    }

    return (
        <AdminProvider websites={websites}>
            <div className="flex h-screen bg-background overflow-hidden">
                <AdminSidebarWrapper websites={websites} />
                <main className="flex-1 overflow-y-auto bg-background">
                    {children}
                </main>
            </div>
        </AdminProvider>
    );
}

function formatChannelName(type: string): string {
    switch (type) {
        case 'whatsapp': return 'WhatsApp';
        case 'instagram': return 'Instagram';
        case 'facebook': return 'Facebook';
        case 'livechat': return 'Live Chat';
        default: return type;
    }
}
