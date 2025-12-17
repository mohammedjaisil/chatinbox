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

interface InstagramSettingsProps {
    websiteId: string;
    integration?: Integration;
    onUpdate: () => void;
}

export function InstagramSettings({ websiteId, integration, onUpdate }: InstagramSettingsProps) {
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, setValue } = useForm({
        defaultValues: {
            instagramAccountId: integration?.credentials?.instagramAccountId || '',
            accessToken: integration?.credentials?.accessToken || '',
        },
    });

    useEffect(() => {
        if (integration) {
            setValue('instagramAccountId', integration.credentials?.instagramAccountId || '');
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
                    type: 'instagram',
                    credentials: values,
                    status: 'active',
                });
            }
            toast.success('Instagram settings saved');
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
                        <CardTitle>Instagram Direct Messages</CardTitle>
                        <CardDescription>
                            Connect your Instagram business account via Facebook Graph API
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
                        <Label htmlFor="instagramAccountId">Instagram Account ID</Label>
                        <Input id="instagramAccountId" placeholder="123456789" {...register('instagramAccountId')} />
                        <p className="text-sm text-muted-foreground">
                            Your Instagram business account ID
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="accessToken">Access Token</Label>
                        <Input id="accessToken" type="password" placeholder="EAAxxxx..." {...register('accessToken')} />
                        <p className="text-sm text-muted-foreground">
                            Instagram Graph API access token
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
