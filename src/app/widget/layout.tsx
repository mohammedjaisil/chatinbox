
import { Inter } from 'next/font/google';
import '../globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'Chat Widget',
    description: 'Embedded Chat Widget',
};

export default function WidgetLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="bg-transparent">
            <body className={`${inter.className} bg-transparent`} suppressHydrationWarning>
                {children}
            </body>
        </html>
    );
}
