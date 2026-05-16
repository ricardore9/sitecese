import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Metadata } from 'next';
import { JesusContent } from '@/components/JesusContent';

import { Suspense } from 'react';

export const metadata: Metadata = {
    title: 'Quem é Jesus? - Igreja CESE',
    description: 'Descubra o plano de salvação, faça sua oração de entrega e entre em contato conosco.',
};

export default function JesusPage() {
    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Carregando...</div>}>
                <JesusContent />
            </Suspense>
            <Footer />
        </div>
    );
}
