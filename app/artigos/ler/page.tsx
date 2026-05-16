'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Calendar, User, ArrowLeft, Share2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

interface Article {
    id: string;
    titulo: string;
    conteudo: string;
    autor: string;
    data_publicacao: string;
    capa: string;
}

function ArticleContent() {
    const [article, setArticle] = useState<Article | null>(null);
    const [loading, setLoading] = useState(true);
    const searchParams = useSearchParams();
    const id = searchParams.get('id');

    useEffect(() => {
        const fetchArticle = async () => {
            if (!id) {
                setLoading(false);
                return;
            }
            try {
                const res = await fetch(`/novo/api/admin_artigos.php?id=${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setArticle(data);
                }
            } catch (error) {
                console.error('Erro ao carregar artigo', error);
            } finally {
                setLoading(false);
            }
        };

        fetchArticle();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-petrol-900"></div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-4">
                <h1 className="text-2xl font-bold text-petrol-900 mb-4">Artigo não encontrado</h1>
                <Link href="/artigos" className="text-blue-600 hover:underline">Voltar para Artigos</Link>
            </div>
        );
    }

    return (
        <article className="pt-32 pb-20">
            {/* Header */}
            <header className="max-w-4xl mx-auto px-4 mb-12 text-center">
                <div className="flex items-center justify-center gap-4 text-sm font-medium text-earth-clay mb-6">
                    <span className="flex items-center gap-1">
                        <Calendar size={16} />
                        {new Date(article.data_publicacao).toLocaleDateString('pt-BR')}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                        <User size={16} />
                        {article.autor}
                    </span>
                </div>
                <h1 className="text-4xl md:text-5xl md:leading-tight font-serif font-bold text-petrol-900 mb-8">
                    {article.titulo}
                </h1>
            </header>

            {/* Cover Image */}
            {article.capa && (
                <div className="max-w-5xl mx-auto px-4 mb-16">
                    <div className="aspect-video rounded-2xl overflow-hidden shadow-xl">
                        <img
                            src={`/novo/${article.capa}`}
                            alt={article.titulo}
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>
            )}

            {/* Content */}
            <div className="max-w-3xl mx-auto px-4">
                <div
                    className="prose prose-lg prose-petrol max-w-none font-sans text-petrol-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: article.conteudo.replace(/\n/g, '<br />') }}
                />

                <div className="mt-16 pt-8 border-t border-gray-200 flex justify-between items-center">
                    <Link
                        href="/artigos"
                        className="flex items-center gap-2 text-petrol-600 font-medium hover:text-earth-clay transition-colors"
                    >
                        <ArrowLeft size={20} />
                        Voltar para Artigos
                    </Link>

                    <button className="flex items-center gap-2 text-petrol-600 font-medium hover:text-earth-clay transition-colors">
                        <Share2 size={20} />
                        Compartilhar
                    </button>
                </div>
            </div>
        </article>
    );
}

export default function ArticleDetailPage() {
    return (
        <main className="min-h-screen bg-background">
            <Header />
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Carregando...</div>}>
                <ArticleContent />
            </Suspense>
            <Footer />
        </main>
    );
}
