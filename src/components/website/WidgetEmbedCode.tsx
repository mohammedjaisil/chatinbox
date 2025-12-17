'use client';

import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface WidgetEmbedCodeProps {
    websiteId: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function WidgetEmbedCode({ websiteId, open, onOpenChange }: WidgetEmbedCodeProps) {
    const getScript = (id: string) => {
        // Assuming the widget script is hosted at /widget.js or typical path
        // In production sending this to a CDN or proper endpoint is better
        const scriptUrl = typeof window !== 'undefined' ? `${window.location.origin}/widget.js` : 'YOUR_DOMAIN/widget.js';

        return `<script>
  (function(w,d,s,o,f,js,fjs){
    w['ConnectInbox']=o;w[o]=w[o]||function(){(w[o].q=w[o].q||[]).push(arguments)};
    js=d.createElement(s),fjs=d.getElementsByTagName(s)[0];
    js.id=o;js.src=f;js.async=1;fjs.parentNode.insertBefore(js,fjs);
  }(window,document,'script','mw','${scriptUrl}'));
  mw('init', { id: '${id}' });
</script>`;
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(getScript(websiteId));
        toast.success('Code copied to clipboard');
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Embed Widget</DialogTitle>
                    <DialogDescription>
                        Copy and paste this code into your website's HTML, just before the closing &lt;/body&gt; tag.
                    </DialogDescription>
                </DialogHeader>
                <div className="bg-muted p-4 rounded-md relative overflow-hidden">
                    <pre className="text-sm font-mono whitespace-pre-wrap break-all text-muted-foreground">
                        {getScript(websiteId)}
                    </pre>
                    <Button
                        size="icon"
                        variant="secondary"
                        className="absolute top-2 right-2 h-8 w-8"
                        onClick={copyToClipboard}
                    >
                        <Copy className="h-4 w-4" />
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
