'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrganizationSwitcher } from '@/components/organization/OrganizationSwitcher';
import { supabase } from '@/lib/supabase';
import type { Website, Integration } from '@/types/database';
import { WhatsAppSettings } from '@/components/integrations/WhatsAppSettings';
import { InstagramSettings } from '@/components/integrations/InstagramSettings';
import { FacebookSettings } from '@/components/integrations/FacebookSettings';
import { LiveChatSettings } from '@/components/integrations/LiveChatSettings';

export default function Integrations() {
    const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
    const [websites, setWebsites] = useState<Website[]>([]);
    const [selectedWebsiteId, setSelectedWebsiteId] = useState<string | null>(null);
    const [integrations, setIntegrations] = useState<Integration[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (selectedOrgId) {
            fetchWebsites();
        }
    }, [selectedOrgId]);

    useEffect(() => {
        if (selectedWebsiteId) {
            fetchIntegrations();
        }
    }, [selectedWebsiteId]);

    const fetchWebsites = async () => {
        if (!selectedOrgId) return;

        try {
            const { data, error } = await supabase
                .from('websites')
                .select('*')
                .eq('organization_id', selectedOrgId);

            if (error) throw error;
            setWebsites(data || []);

            if (data && data.length > 0) {
                setSelectedWebsiteId(data[0].id);
            }
        } catch (error) {
            console.error('Error fetching websites:', error);
        }
    };

    const fetchIntegrations = async () => {
        if (!selectedWebsiteId) return;

        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('integrations')
                .select('*')
                .eq('website_id', selectedWebsiteId);

            if (error) throw error;
            setIntegrations(data || []);
        } catch (error) {
            console.error('Error fetching integrations:', error);
        } finally {
            setLoading(false);
        }
    };

    const selectedWebsite = websites.find((w) => w.id === selectedWebsiteId);

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Integrations</h1>
                <p className="text-muted-foreground mt-1">
                    Connect WhatsApp, Instagram, Facebook, and Live Chat to your websites
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
                <div>
                    <label className="text-sm font-medium mb-2 block">Organization</label>
                    <OrganizationSwitcher
                        selectedOrgId={selectedOrgId}
                        onSelectOrg={setSelectedOrgId}
                    />
                </div>
                {websites.length > 0 && (
                    <div className="lg:col-span-3">
                        <label className="text-sm font-medium mb-2 block">Website</label>
                        <Tabs
                            value={selectedWebsiteId || undefined}
                            onValueChange={setSelectedWebsiteId}
                            className="w-full"
                        >
                            <TabsList className="w-full justify-start overflow-x-auto">
                                {websites.map((website) => (
                                    <TabsTrigger key={website.id} value={website.id}>
                                        {website.name}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>
                    </div>
                )}
            </div>

            {!selectedOrgId || !selectedWebsiteId ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Settings className="w-12 h-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Select a website</h3>
                        <p className="text-muted-foreground">
                            Choose an organization and website to configure integrations
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Tabs defaultValue="whatsapp" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-6">
                        <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
                        <TabsTrigger value="instagram">Instagram</TabsTrigger>
                        <TabsTrigger value="facebook">Facebook</TabsTrigger>
                        <TabsTrigger value="livechat">Live Chat</TabsTrigger>
                    </TabsList>

                    <TabsContent value="whatsapp">
                        <WhatsAppSettings
                            websiteId={selectedWebsiteId}
                            integration={integrations.find((i) => i.type === 'whatsapp')}
                            onUpdate={fetchIntegrations}
                        />
                    </TabsContent>

                    <TabsContent value="instagram">
                        <InstagramSettings
                            websiteId={selectedWebsiteId}
                            integration={integrations.find((i) => i.type === 'instagram')}
                            onUpdate={fetchIntegrations}
                        />
                    </TabsContent>

                    <TabsContent value="facebook">
                        <FacebookSettings
                            websiteId={selectedWebsiteId}
                            integration={integrations.find((i) => i.type === 'facebook')}
                            onUpdate={fetchIntegrations}
                        />
                    </TabsContent>

                    <TabsContent value="livechat">
                        <LiveChatSettings
                            websiteId={selectedWebsiteId}
                            website={selectedWebsite}
                            integration={integrations.find((i) => i.type === 'livechat')}
                            onUpdate={fetchIntegrations}
                        />
                    </TabsContent>
                </Tabs>
            )}
        </div>
    );
}
