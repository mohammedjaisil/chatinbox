'use client';

import { useState, useEffect } from 'react';
import { Check, ChevronsUpDown, Building2, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { supabase } from '@/lib/supabase';
import type { Organization } from '@/types/database';

interface OrganizationSwitcherProps {
    selectedOrgId: string | null;
    onSelectOrg: (orgId: string) => void;
    onCreateNew?: () => void;
}

export function OrganizationSwitcher({
    selectedOrgId,
    onSelectOrg,
    onCreateNew,
}: OrganizationSwitcherProps) {
    const [open, setOpen] = useState(false);
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrganizations();
    }, []);

    const fetchOrganizations = async () => {
        try {
            const { data, error } = await supabase
                .from('organizations')
                .select('*')
                .order('name');

            if (error) throw error;
            setOrganizations(data || []);

            // Auto-select first org if none selected
            if (!selectedOrgId && data && data.length > 0) {
                onSelectOrg(data[0].id);
            }
        } catch (error) {
            console.error('Error fetching organizations:', error);
        } finally {
            setLoading(false);
        }
    };

    const selectedOrg = organizations.find((org) => org.id === selectedOrgId);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between px-3"
                >
                    <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-4 h-4 text-primary-foreground" />
                        </div>
                        <div className="flex flex-col items-start min-w-0">
                            <span className="text-sm font-semibold truncate">
                                {selectedOrg?.name || 'Select organization'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {organizations.length} {organizations.length === 1 ? 'organization' : 'organizations'}
                            </span>
                        </div>
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[280px] p-0" align="start">
                <Command>
                    <CommandInput placeholder="Search organizations..." />
                    <CommandList>
                        <CommandEmpty>No organizations found.</CommandEmpty>
                        <CommandGroup>
                            {organizations.map((org) => (
                                <CommandItem
                                    key={org.id}
                                    value={org.name}
                                    onSelect={() => {
                                        onSelectOrg(org.id);
                                        setOpen(false);
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            'mr-2 h-4 w-4',
                                            selectedOrgId === org.id ? 'opacity-100' : 'opacity-0'
                                        )}
                                    />
                                    <div className="flex flex-col">
                                        <span className="font-medium">{org.name}</span>
                                        <span className="text-xs text-muted-foreground">{org.slug}</span>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        {onCreateNew && (
                            <>
                                <CommandSeparator />
                                <CommandGroup>
                                    <CommandItem
                                        onSelect={() => {
                                            setOpen(false);
                                            onCreateNew();
                                        }}
                                    >
                                        <Plus className="mr-2 h-4 w-4" />
                                        Create organization
                                    </CommandItem>
                                </CommandGroup>
                            </>
                        )}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
