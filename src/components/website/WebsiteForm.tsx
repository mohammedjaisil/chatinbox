'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import type { Website } from '@/types/database';

const formSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    domain: z.string().min(3, 'Domain must be at least 3 characters'),
});

type FormValues = z.infer<typeof formSchema>;

interface WebsiteFormProps {
    website?: Website;
    organizationId: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function WebsiteForm({
    website,
    organizationId,
    open,
    onOpenChange,
    onSuccess,
}: WebsiteFormProps) {
    const [loading, setLoading] = useState(false);
    const isEditing = !!website;

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: website?.name || '',
            domain: website?.domain || '',
        },
    });

    const onSubmit = async (values: FormValues) => {
        setLoading(true);
        try {
            if (isEditing) {
                const { error } = await supabase
                    .from('websites')
                    .update({
                        name: values.name,
                        domain: values.domain,
                    })
                    .eq('id', website.id);

                if (error) throw error;
                toast.success('Website updated successfully');
            } else {
                const { error } = await supabase.from('websites').insert({
                    organization_id: organizationId,
                    name: values.name,
                    domain: values.domain,
                });

                if (error) throw error;
                toast.success('Website created successfully');
            }

            form.reset();
            onOpenChange(false);
            onSuccess?.();
        } catch (error: any) {
            console.error('Error saving website:', error);
            toast.error(error.message || 'Failed to save website');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>
                        {isEditing ? 'Edit Website' : 'Add Website'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Update your website details.'
                            : 'Add a new website to integrate with social platforms.'}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Website Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="My E-commerce Store" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        A friendly name to identify this website.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="domain"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Domain</FormLabel>
                                    <FormControl>
                                        <Input placeholder="example.com" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        The domain name of your website (without http://).
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
