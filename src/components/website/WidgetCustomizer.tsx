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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import type { Website, WidgetConfig } from '@/types/database';

const formSchema = z.object({
    primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color'),
    launcherColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color').optional(),
    position: z.enum(['bottom-right', 'bottom-left', 'top-right', 'top-left']),
    welcomeMessage: z.string().min(1, 'Welcome message is required'),
    placeholderText: z.string().min(1, 'Placeholder text is required'),
    showAvatar: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

interface WidgetCustomizerProps {
    website: Website;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function WidgetCustomizer({
    website,
    open,
    onOpenChange,
    onSuccess,
}: WidgetCustomizerProps) {
    const [loading, setLoading] = useState(false);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            primaryColor: website.widget_config.primaryColor || '#6366f1',
            launcherColor: website.widget_config.launcherColor || website.widget_config.primaryColor || '#6366f1',
            position: website.widget_config.position || 'bottom-right',
            welcomeMessage: website.widget_config.welcomeMessage || 'Hi! How can we help you today?',
            placeholderText: website.widget_config.placeholderText || 'Type a message...',
            showAvatar: website.widget_config.showAvatar !== false,
        },
    });

    const onSubmit = async (values: FormValues) => {
        setLoading(true);
        try {
            const updatedConfig: WidgetConfig = {
                ...website.widget_config,
                ...values,
            };

            const { error } = await supabase
                .from('websites')
                .update({ widget_config: updatedConfig })
                .eq('id', website.id);

            if (error) throw error;

            toast.success('Widget settings updated successfully');
            onOpenChange(false);
            onSuccess?.();
        } catch (error: any) {
            console.error('Error updating widget config:', error);
            toast.error(error.message || 'Failed to update widget settings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Customize Chat Widget</DialogTitle>
                    <DialogDescription>
                        Customize the appearance and behavior of your chatbot widget.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="primaryColor"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Header/Theme Color</FormLabel>
                                    <div className="flex gap-2">
                                        <FormControl>
                                            <Input type="color" className="w-20 h-10" {...field} />
                                        </FormControl>
                                        <FormControl>
                                            <Input placeholder="#6366f1" {...field} />
                                        </FormControl>
                                    </div>
                                    <FormDescription>
                                        The color of the chat window header and visitor messages.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="launcherColor"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Launcher Icon Color</FormLabel>
                                    <div className="flex gap-2">
                                        <FormControl>
                                            <Input type="color" className="w-20 h-10" {...field} />
                                        </FormControl>
                                        <FormControl>
                                            <Input placeholder="#6366f1" {...field} />
                                        </FormControl>
                                    </div>
                                    <FormDescription>
                                        The color of the floating chat button.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="position"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Position</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select position" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="bottom-right">Bottom Right</SelectItem>
                                            <SelectItem value="bottom-left">Bottom Left</SelectItem>
                                            <SelectItem value="top-right">Top Right</SelectItem>
                                            <SelectItem value="top-left">Top Left</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormDescription>
                                        Where the widget appears on your website.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="welcomeMessage"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Welcome Message</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Hi! How can we help you today?" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        The first message visitors see when they open the chat.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="placeholderText"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Placeholder Text</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Type a message..." {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        Placeholder text for the message input field.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-end gap-2 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
