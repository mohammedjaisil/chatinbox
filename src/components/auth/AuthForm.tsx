'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export function AuthForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const router = useRouter();

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Sanitize input
        const cleanEmail = email.replace(/\s+/g, '').toLowerCase(); // Remove all whitespace

        console.log('Attempting auth with:', { original: email, clean: cleanEmail, length: cleanEmail.length });

        // Client-side regex check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(cleanEmail)) {
            toast.error('Please enter a valid email address');
            setLoading(false);
            return;
        }

        try {
            if (isSignUp) {
                const { error, data } = await supabase.auth.signUp({
                    email: cleanEmail,
                    password,
                    options: {
                        emailRedirectTo: `${location.origin}/auth/callback`,
                        data: {
                            full_name: cleanEmail.split('@')[0], // Default name
                            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanEmail}`,
                        }
                    },
                });
                if (error) throw error;
                if (data.user && data.user.identities && data.user.identities.length === 0) {
                    toast.error('This email is already registered. Please sign in.');
                } else {
                    toast.success('Check your email to confirm your account!');
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: cleanEmail,
                    password,
                });
                if (error) throw error;
                toast.success('Successfully logged in!');
                router.refresh();
                router.push('/');
            }
        } catch (error: any) {
            console.error('Auth error:', error);
            toast.error(error.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <CardTitle>{isSignUp ? 'Create an Account' : 'Welcome Back'}</CardTitle>
                <CardDescription>
                    {isSignUp
                        ? 'Enter your email to create your account'
                        : 'Enter your email to sign in to your account'}
                </CardDescription>
            </CardHeader>
            <form onSubmit={handleAuth}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="m@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isSignUp ? 'Sign Up' : 'Sign In'}
                    </Button>
                    <Button
                        type="button"
                        variant="link"
                        className="w-full"
                        onClick={() => setIsSignUp(!isSignUp)}
                    >
                        {isSignUp
                            ? 'Already have an account? Sign In'
                            : "Don't have an account? Sign Up"}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
