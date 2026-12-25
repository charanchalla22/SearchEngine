import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { UserAuthProvider } from '@/components/auth/UserAuthProvider';
import { PageTransitionProvider } from '@/components/layout/PageTransitionProvider';

const hostGrotesk = localFont({
  src: [
    { path: './fonts/host-grotesk-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/host-grotesk-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-host-grotesk',
  display: 'swap',
});

const dmSans = localFont({
  src: [
    { path: './fonts/dm-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/dm-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = localFont({
  src: [
    { path: './fonts/jetbrains-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/jetbrains-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SearchEngine — Give Your AI Its Own Connection to the Web',
  description:
    'Independent web search and AI-powered information retrieval for the next generation of applications. By Leedfintech.',
  openGraph: {
    title: 'SearchEngine by Leedfintech — Waitlist Open',
    description:
      'Independent web search and AI-powered information retrieval for the next generation of applications.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SearchEngine by Leedfintech',
    description:
      'Give your AI its own connection to the web. Follow an interactive query through SearchEngine and join the waitlist.',
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('se-theme-mode');
    var pref = (saved === 'light' || saved === 'dark' || saved === 'system') ? saved : 'system';
    var resolved = pref === 'system'
      ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
      : pref;
    var root = document.documentElement;
    root.setAttribute('data-theme', resolved);
    root.classList.toggle('dark', resolved === 'dark');
    root.classList.toggle('light', resolved === 'light');
    root.style.colorScheme = resolved;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${hostGrotesk.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[var(--background)] font-body text-[var(--foreground)] antialiased selection:bg-[var(--accent-soft)] selection:text-[var(--foreground)]"
      >
        <ThemeProvider>
          <UserAuthProvider>
            <PageTransitionProvider>
              <ErrorBoundary>{children}</ErrorBoundary>
            </PageTransitionProvider>
          </UserAuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
