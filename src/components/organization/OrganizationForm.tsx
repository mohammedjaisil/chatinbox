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
import type { Organization } from '@/types/database';

const formSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    slug: z.string()
        .min(2, 'Slug must be at least 2 characters')
        .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
    logo_url: z.string().url().optional().or(z.literal('')),
});

type FormValues = z.infer<typeof formSchema>;

interface OrganizationFormProps {
    organization?: Organization;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function OrganizationForm({
    organization,
    open,
    onOpenChange,
    onSuccess,
}: OrganizationFormProps) {
    const [loading, setLoading] = useState(false);
    const isEditing = !!organization;

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: organization?.name || '',
            slug: organization?.slug || '',
            logo_url: organization?.logo_url || '',
        },
    });

    const onSubmit = async (values: FormValues) => {
        setLoading(true);
        try {
            if (isEditing) {
                const { error } = await supabase
                    .from('organizations')
                    .update({
                        name: values.name,
                        slug: values.slug,
                        logo_url: values.logo_url || null,
                    })
                    .eq('id', organization.id);

                if (error) throw error;
                toast.success('Organization updated successfully');
            } else {
                const { error } = await supabase.from('organizations').insert({
                    name: values.name,
                    slug: values.slug,
                    logo_url: values.logo_url || null,
                });

                if (error) throw error;
                toast.success('Organization created successfully');
            }

            form.reset();
            onOpenChange(false);
            onSuccess?.();
        } catch (error: any) {
            console.error('Error saving organization:', error);
            toast.error(error.message || 'Failed to save organization');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>
                        {isEditing ? 'Edit Organization' : 'Create Organization'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Update your organization details.'
                            : 'Add a new organization to manage websites and integrations.'}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Organization Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Acme Inc" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        The display name for your organization.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="slug"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Slug</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="acme-inc"
                                            {...field}
                                            onChange={(e) => {
                                                const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-');
                                                field.onChange(value);
                                            }}
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        A unique identifier (lowercase, numbers, hyphens only).
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="logo_url"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Logo URL (Optional)</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="url"
                                            placeholder="https://example.com/logo.png"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        URL to your organization's logo image.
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
