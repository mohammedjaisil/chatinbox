'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import type { Integration } from '@/types/database';

interface WhatsAppSettingsProps {
    websiteId: string;
    integration?: Integration;
    onUpdate: () => void;
}

export function WhatsAppSettings({ websiteId, integration, onUpdate }: WhatsAppSettingsProps) {
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, setValue } = useForm({
        defaultValues: {
            phoneNumberId: integration?.credentials?.phoneNumberId || '',
            accessToken: integration?.credentials?.accessToken || '',
            webhookToken: integration?.credentials?.webhookToken || '',
        },
    });

    useEffect(() => {
        if (integration) {
            setValue('phoneNumberId', integration.credentials?.phoneNumberId || '');
            setValue('accessToken', integration.credentials?.accessToken || '');
            setValue('webhookToken', integration.credentials?.webhookToken || '');
        }
    }, [integration, setValue]);

    const onSubmit = async (values: any) => {
        setLoading(true);
        try {
            if (integration) {
                await supabase
                    .from('integrations')
                    .update({
                        credentials: values,
                        status: 'active',
                    })
                    .eq('id', integration.id);
            } else {
                await supabase.from('integrations').insert({
                    website_id: websiteId,
                    type: 'whatsapp',
                    credentials: values,
                    status: 'active',
                });
            }
            toast.success('WhatsApp settings saved');
            onUpdate();
        } catch (error: any) {
            toast.error(error.message || 'Failed to save settings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>WhatsApp Business API</CardTitle>
                        <CardDescription>
                            Connect your WhatsApp Business account to receive and send messages
                        </CardDescription>
                    </div>
                    {integration && (
                        <Badge variant={integration.status === 'active' ? 'default' : 'secondary'}>
                            {integration.status}
                        </Badge>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="phoneNumberId">Phone Number ID</Label>
                        <Input id="phoneNumberId" placeholder="123456789" {...register('phoneNumberId')} />
                        <p className="text-sm text-muted-foreground">
                            Your WhatsApp Business phone number ID from Meta Business
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="accessToken">Access Token</Label>
                        <Input id="accessToken" type="password" placeholder="EAAxxxx..." {...register('accessToken')} />
                        <p className="text-sm text-muted-foreground">
                            Your WhatsApp Business API access token
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="webhookToken">Webhook Verification Token</Label>
                        <Input id="webhookToken" placeholder="your-secret-token" {...register('webhookToken')} />
                        <p className="text-sm text-muted-foreground">
                            Create a random string (e.g., "connect-inbox-verify-123") and paste it here AND in Meta.
                        </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label>Webhook URL (for Meta)</Label>
                        <div className="flex gap-2">
                            <Input
                                readOnly
                                value={typeof window !== 'undefined' ? `${window.location.origin}/api/webhooks/whatsapp` : ''}
                                className="bg-muted font-mono text-xs"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    navigator.clipboard.writeText(`${window.location.origin}/api/webhooks/whatsapp`);
                                    toast.success('Copied URL');
                                }}
                            >
                                Copy
                            </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Paste this URL into the "Callback URL" field in your WhatsApp App configuration.
                        </p>
                    </div>
                    <Button type="submit" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Settings'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
