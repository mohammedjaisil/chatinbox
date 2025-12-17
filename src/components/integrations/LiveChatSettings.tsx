'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import type { Integration, Website } from '@/types/database';
import { WidgetCustomizer } from '@/components/website/WidgetCustomizer';
import { WidgetEmbedCode } from '@/components/website/WidgetEmbedCode';

interface LiveChatSettingsProps {
    websiteId: string;
    website?: Website;
    integration?: Integration;
    onUpdate: () => void;
}

export function LiveChatSettings({ websiteId, website, integration, onUpdate }: LiveChatSettingsProps) {
    const [loading, setLoading] = useState(false);
    const [customizerOpen, setCustomizerOpen] = useState(false);
    const [embedCodeOpen, setEmbedCodeOpen] = useState(false);

    const handleActivate = async () => {
        setLoading(true);
        try {
            if (integration) {
                await supabase
                    .from('integrations')
                    .update({ status: 'active' })
                    .eq('id', integration.id);
            } else {
                await supabase.from('integrations').insert({
                    website_id: websiteId,
                    type: 'livechat',
                    status: 'active',
                });
            }
            toast.success('Live chat activated');
            onUpdate();
        } catch (error: any) {
            toast.error(error.message || 'Failed to activate live chat');
        } finally {
            setLoading(false);
        }
    };

    const isActive = integration?.status === 'active';

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Live Chat Widget</CardTitle>
                            <CardDescription>
                                Add a live chat widget to your website for real-time customer support
                            </CardDescription>
                        </div>
                        {integration && (
                            <Badge variant={isActive ? 'default' : 'secondary'}>
                                {integration.status}
                            </Badge>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isActive ? (
                        <div className="flex items-center gap-2 p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                            <span className="text-sm font-medium text-green-900 dark:text-green-100">
                                Live chat is active on your website
                            </span>
                        </div>
                    ) : null}

                    <div className="space-y-3">
                        {!isActive && (
                            <Button onClick={handleActivate} disabled={loading} className="w-full">
                                <MessageSquare className="w-4 h-4 mr-2" />
                                {loading ? 'Activating...' : 'Activate Live Chat'}
                            </Button>
                        )}

                        {website && (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => setCustomizerOpen(true)}
                                    className="w-full"
                                >
                                    Customize Widget Appearance
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setEmbedCodeOpen(true)}
                                    className="w-full"
                                >
                                    Get Embed Code
                                </Button>
                            </>
                        )}
                    </div>

                    <div className="space-y-2 text-sm text-muted-foreground">
                        <p><strong>How it works:</strong></p>
                        <ol className="list-decimal list-inside space-y-1 ml-2">
                            <li>Customize your widget's appearance</li>
                            <li>Copy the embed code</li>
                            <li>Paste it into your website's HTML</li>
                            <li>Visitors can start chatting instantly</li>
                            <li>All messages appear in your unified inbox</li>
                        </ol>
                    </div>
                </CardContent>
            </Card>

            {website && (
                <>
                    <WidgetCustomizer
                        website={website}
                        open={customizerOpen}
                        onOpenChange={setCustomizerOpen}
                        onSuccess={onUpdate}
                    />
                    <WidgetEmbedCode
                        websiteId={websiteId}
                        open={embedCodeOpen}
                        onOpenChange={setEmbedCodeOpen}
                    />
                </>
            )}
        </>
    );
}
