'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Globe, Code, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { WebsiteForm } from '@/components/website/WebsiteForm';
import { WidgetEmbedCode } from '@/components/website/WidgetEmbedCode';
import { WidgetCustomizer } from '@/components/website/WidgetCustomizer';
import { OrganizationSwitcher } from '@/components/organization/OrganizationSwitcher';
import { supabase } from '@/lib/supabase';
import type { Website } from '@/types/database';
import { toast } from 'sonner';

export default function Websites() {
    const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
    const [websites, setWebsites] = useState<Website[]>([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [embedCodeOpen, setEmbedCodeOpen] = useState(false);
    const [customizerOpen, setCustomizerOpen] = useState(false);
    const [selectedWebsite, setSelectedWebsite] = useState<Website | undefined>();
    const [deleteId, setDeleteId] = useState<string | null>(null);

    useEffect(() => {
        if (selectedOrgId) {
            fetchWebsites();
        }
    }, [selectedOrgId]);

    const fetchWebsites = async () => {
        if (!selectedOrgId) return;

        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('websites')
                .select('*')
                .eq('organization_id', selectedOrgId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setWebsites(data || []);
        } catch (error) {
            console.error('Error fetching websites:', error);
            toast.error('Failed to load websites');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;

        try {
            const { error } = await supabase
                .from('websites')
                .delete()
                .eq('id', deleteId);

            if (error) throw error;
            toast.success('Website deleted successfully');
            fetchWebsites();
        } catch (error: any) {
            console.error('Error deleting website:', error);
            toast.error(error.message || 'Failed to delete website');
        } finally {
            setDeleteId(null);
        }
    };

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Websites</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage websites and their integration settings
                    </p>
                </div>
                <Button
                    onClick={() => setFormOpen(true)}
                    disabled={!selectedOrgId}
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Website
                </Button>
            </div>

            <div className="mb-6 max-w-xs">
                <label className="text-sm font-medium mb-2 block">Select Organization</label>
                <OrganizationSwitcher
                    selectedOrgId={selectedOrgId}
                    onSelectOrg={setSelectedOrgId}
                />
            </div>

            {!selectedOrgId ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Globe className="w-12 h-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Select an organization</h3>
                        <p className="text-muted-foreground">
                            Choose an organization to view and manage its websites
                        </p>
                    </CardContent>
                </Card>
            ) : loading ? (
                <div className="text-center py-12">Loading...</div>
            ) : websites.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Globe className="w-12 h-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No websites yet</h3>
                        <p className="text-muted-foreground mb-4">
                            Add your first website to enable integrations
                        </p>
                        <Button onClick={() => setFormOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Website
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {websites.map((website) => (
                        <Card key={website.id} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                                        <Globe className="w-5 h-5 text-primary-foreground" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{website.name}</CardTitle>
                                        <CardDescription className="text-xs">
                                            {website.domain}
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full"
                                    onClick={() => {
                                        setSelectedWebsite(website);
                                        setEmbedCodeOpen(true);
                                    }}
                                >
                                    <Code className="w-4 h-4 mr-2" />
                                    Get Embed Code
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full"
                                    onClick={() => {
                                        setSelectedWebsite(website);
                                        setCustomizerOpen(true);
                                    }}
                                >
                                    <Palette className="w-4 h-4 mr-2" />
                                    Customize Widget
                                </Button>
                                <div className="flex gap-2 pt-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => {
                                            setSelectedWebsite(website);
                                            setFormOpen(true);
                                        }}
                                    >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => setDeleteId(website.id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {selectedOrgId && (
                <WebsiteForm
                    website={selectedWebsite}
                    organizationId={selectedOrgId}
                    open={formOpen}
                    onOpenChange={(open) => {
                        setFormOpen(open);
                        if (!open) setSelectedWebsite(undefined);
                    }}
                    onSuccess={fetchWebsites}
                />
            )}

            {selectedWebsite && (
                <>
                    <WidgetEmbedCode
                        websiteId={selectedWebsite.id}
                        open={embedCodeOpen}
                        onOpenChange={setEmbedCodeOpen}
                    />
                    <WidgetCustomizer
                        website={selectedWebsite}
                        open={customizerOpen}
                        onOpenChange={setCustomizerOpen}
                        onSuccess={fetchWebsites}
                    />
                </>
            )}

            <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete this website and all associated
                            integrations and conversations. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
