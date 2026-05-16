'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Calendar, User } from 'lucide-react';
import { articles as fallbackArticles } from '@/lib/data/articles';

interface Article {
    id: string;
    titulo: string;
    resumo: string;
    autor: string;
    data_publicacao: string;
    capa: string;
}

export default function ArticlesPage() {
    const [articles, setArticles] = useState<Article[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadFallback = () => {
            setArticles(fallbackArticles.map(a => ({
                id: a.id,
                titulo: a.title,
                resumo: a.excerpt,
                autor: a.author,
                data_publicacao: a.date,
                capa: a.image
            })));
        };

        const fetchArticles = async () => {
            try {
                const res = await fetch('/novo/api/admin_artigos.php');
                const text = await res.text();
                
                try {
                    const data = JSON.parse(text);
                    if (Array.isArray(data) && data.length > 0) {
                        setArticles(data);
                    } else {
                        loadFallback();
                    }
                } catch (e) {
                    loadFallback();
                }
            } catch (error) {
                console.error('Erro ao carregar artigos', error);
                loadFallback();
            } finally {
                setLoading(false);
            }
        };

        fetchArticles();
    }, []);

    return (
        <main className="min-h-screen bg-background">
            <Header />
            <section className="pt-32 pb-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <span className="text-earth-clay font-bold tracking-wider text-sm uppercase">Edificação</span>
                        <h1 className="text-4xl md:text-5xl font-serif font-bold text-petrol-900 mt-2 mb-6">Artigos & Estudos</h1>
                        <p className="text-lg text-petrol-600 max-w-2xl mx-auto">
                            Conteúdo profundo para fortalecer sua fé e equipar você para a vida cristã.
                        </p>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-petrol-900"></div>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {articles.map((article) => (
                                <Link href={`/artigos/ler?id=${article.id}`} key={article.id} className="group cursor-pointer">
                                    <article className="h-full bg-white rounded-2xl overflow-hidden border border-petrol-100 hover:shadow-xl transition-shadow flex flex-col">
                                        <div className="aspect-[4/3] bg-gray-200 overflow-hidden relative">
                                            {article.capa ? (
                                                <img
                                                    src={article.capa.startsWith('http') ? article.capa : `/novo/${article.capa}`}
                                                    alt={article.titulo}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-petrol-50 text-petrol-300">
                                                    <span className="text-2xl font-serif">CESE</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-8 flex-1 flex flex-col">
                                            <div className="flex items-center gap-2 text-xs font-medium text-earth-clay mb-3">
                                                <Calendar size={12} />
                                                <span>{new Date(article.data_publicacao).toLocaleDateString('pt-BR')}</span>
                                                <span>•</span>
                                                <User size={12} />
                                                <span>{article.autor}</span>
                                            </div>
                                            <h2 className="text-xl font-bold text-petrol-900 mb-3 group-hover:text-petrol-600 transition-colors">
                                                {article.titulo}
                                            </h2>
                                            <p className="text-petrol-600 text-sm line-clamp-3 mb-6 flex-1">
                                                {article.resumo}
                                            </p>
                                            <span className="text-petrol-900 font-bold text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform mt-auto">
                                                Ler completo &rarr;
                                            </span>
                                        </div>
                                    </article>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <Footer />
        </main>
    );
}
