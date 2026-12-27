import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Corbel Software — Client Enquiries',
  description:
    'Full-stack client enquiry management application for recording, searching, reviewing, and tracking service enquiries.',
  openGraph: {
    title: 'Corbel Software — Client Enquiries',
    description:
      'Full-stack client enquiry management application for recording, searching, reviewing, and tracking service enquiries.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Corbel Software — Client Enquiries',
    description:
      'Full-stack client enquiry management application for recording, searching, reviewing, and tracking service enquiries.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F5F7FA] text-[#0F172A] font-sans antialiased selection:bg-[#0F2942] selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
