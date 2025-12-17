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

interface FacebookSettingsProps {
    websiteId: string;
    integration?: Integration;
    onUpdate: () => void;
}

export function FacebookSettings({ websiteId, integration, onUpdate }: FacebookSettingsProps) {
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, setValue } = useForm({
        defaultValues: {
            pageId: integration?.credentials?.pageId || '',
            accessToken: integration?.credentials?.accessToken || '',
        },
    });

    useEffect(() => {
        if (integration) {
            setValue('pageId', integration.credentials?.pageId || '');
            setValue('accessToken', integration.credentials?.accessToken || '');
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
                    type: 'facebook',
                    credentials: values,
                    status: 'active',
                });
            }
            toast.success('Facebook settings saved');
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
                        <CardTitle>Facebook Messenger</CardTitle>
                        <CardDescription>
                            Connect your Facebook Page to receive Messenger conversations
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
                        <Label htmlFor="pageId">Facebook Page ID</Label>
                        <Input id="pageId" placeholder="123456789" {...register('pageId')} />
                        <p className="text-sm text-muted-foreground">
                            Your Facebook Page ID
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="accessToken">Page Access Token</Label>
                        <Input id="accessToken" type="password" placeholder="EAAxxxx..." {...register('accessToken')} />
                        <p className="text-sm text-muted-foreground">
                            Facebook Page access token for Messenger API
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
