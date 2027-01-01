import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import { ThemeProvider } from '@/components/ThemeProvider';
import Toaster from '@/components/Toaster';
import AuthModal from '@/components/AuthModal';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NOVA Terminal • Smart Market Watchlist',
  description: 'Meaningful market changes over noise.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} h-screen bg-[var(--background)] text-[var(--foreground)] flex overflow-hidden`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <div className="flex w-full h-screen">
            <Sidebar />
            <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden bg-[var(--background)]">
              {/* Ambient Background Glow Highlights */}
              <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none -z-0" />
              <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none -z-0" />
              <div className="absolute top-1/3 right-10 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none -z-0" />
              
              <Topbar />
              <div className="flex-1 min-h-0 overflow-x-hidden overflow-y-auto relative z-10 w-full">
                {children}
              </div>
            </div>
          </div>
          <Toaster />
          <AuthModal />
        </ThemeProvider>
      </body>
    </html>
  );
}
