import { ChatWidget } from '@/components/website/ChatWidget';

export default function WidgetPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const websiteId = searchParams.websiteId as string;

    if (!websiteId) {
        return null;
    }

    return (
        <div className="bg-transparent min-h-screen flex items-end justify-end p-0">
            <ChatWidget websiteId={websiteId} />
        </div>
    );
}
