import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import { StructuredData } from '@/components/seo/StructuredData';
import { Header } from '@/components/layout/Header';
import { MobileFloatingCTA } from '@/components/ui/MobileFloatingCTA';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata: Metadata = {
    metadataBase: new URL('https://igrejacese.com.br'),
    title: 'Igreja CESE - Comunidade Evangélica Senhor dos Exércitos',
    description: 'Uma igreja que busca ser uma família com muitos filhos iguais a Jesus',
    keywords: ['Igreja', 'Evangélica', 'Cristã', 'Jesus', 'Culto', 'Família', 'Assunção', 'SBC'],
    openGraph: {
        title: 'Igreja CESE - Comunidade Evangélica Senhor dos Exércitos',
        description: 'Uma igreja que busca ser uma família com muitos filhos iguais a Jesus',
        url: 'https://igrejacese.com.br',
        siteName: 'Igreja CESE',
        images: [
            {
                url: 'https://igrejacese.com.br/novo/images/foto-igreja1.jpg',
                width: 1200,
                height: 630,
                alt: 'Fachada da Igreja CESE',
            }
        ],
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Igreja CESE - Comunidade Evangélica Senhor dos Exércitos',
        description: 'Uma igreja que busca ser uma família com muitos filhos iguais a Jesus',
        images: ['https://igrejacese.com.br/novo/images/foto-igreja1.jpg'],
    }
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="pt-BR" className={`${inter.variable} ${outfit.variable}`}>
            <head>
                <StructuredData />
                
                {/* Google Analytics Script Bruto Nativo */}
                <script async src="https://www.googletagmanager.com/gtag/js?id=G-VB9YV8ER06"></script>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            window.dataLayer = window.dataLayer || [];
                            function gtag(){dataLayer.push(arguments);}
                            gtag('js', new Date());
                            gtag('config', 'G-VB9YV8ER06');
                        `,
                    }}
                />
            </head>
            <body className={inter.className}>
                <Header />
                {children}
                <MobileFloatingCTA />
            </body>
        </html>
    );
}
