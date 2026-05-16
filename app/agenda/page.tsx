'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ExternalLink } from 'lucide-react';

export default function AgendaPage() {
    return (
        <main className="min-h-screen bg-background">
            <Header />
            <section className="pt-32 pb-20 px-4 min-h-[80vh] flex flex-col">
                <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
                    <div className="text-center mb-10">
                        <span className="text-earth-clay font-bold tracking-wider text-sm uppercase">Programação</span>
                        <h1 className="text-4xl md:text-5xl font-serif font-bold text-petrol-900 mt-2">Agenda CESE</h1>
                        <p className="text-petrol-600 mt-4">
                            Confira nossa programação completa de cultos e eventos.
                        </p>
                    </div>

                    <div className="flex-1 bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 relative min-h-[600px]">
                        <iframe
                            src="https://www.igrejacese.com.br/agenda"
                            className="w-full h-full absolute inset-0 border-0"
                            title="Agenda CESE"
                        />
                        <div className="absolute inset-0 flex items-center justify-center -z-10 bg-gray-50">
                            <div className="text-center">
                                <p className="text-gray-500 mb-4">Carregando agenda...</p>
                                <a
                                    href="https://www.igrejacese.com.br/agenda"
                                    target="_blank"
                                    className="inline-flex items-center gap-2 text-petrol-900 font-bold hover:underline"
                                >
                                    Abrir em nova janela <ExternalLink size={16} />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}
