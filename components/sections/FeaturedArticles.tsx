'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, User } from 'lucide-react';
import { articles as fallbackArticles } from '@/lib/data/articles';

interface Article {
    id: string;
    titulo: string;
    resumo: string;
    autor: string;
    data_publicacao: string;
    capa: string;
}

export function FeaturedArticles() {
    const [articles, setArticles] = useState<Article[]>([]);

    useEffect(() => {
        const loadFallback = () => {
            setArticles(fallbackArticles.map(a => ({
                id: a.id,
                titulo: a.title,
                resumo: a.excerpt,
                autor: a.author,
                data_publicacao: a.date,
                capa: a.image
            })).slice(0, 3));
        };

        const fetchArticles = async () => {
            try {
                const res = await fetch('/novo/api/admin_artigos.php?destaque=1');
                const text = await res.text();
                
                try {
                    const data = JSON.parse(text);
                    if (Array.isArray(data) && data.length > 0) {
                        setArticles(data.slice(0, 3));
                    } else {
                        loadFallback();
                    }
                } catch (e) {
                    loadFallback();
                }
            } catch (error) {
                console.error('Erro ao buscar destaques', error);
                loadFallback();
            }
        };
        fetchArticles();
    }, []);

    if (articles.length === 0) return null;

    return (
        <section className="py-24 px-4 bg-gray-50" id="artigos">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div>
                        <h2 className="text-sm font-bold tracking-widest text-petrol-600 uppercase mb-2">
                            Edificação
                        </h2>
                        <h3 className="text-3xl md:text-5xl font-serif text-petrol-900 font-bold">
                            Artigos em Destaque
                        </h3>
                    </div>
                    <Link
                        href="/artigos"
                        className="group flex items-center gap-2 text-earth-clay hover:text-earth-sand transition-colors font-medium border-b border-earth-clay/30 pb-1"
                    >
                        Ver todos os artigos
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {articles.map((article) => (
                        <Link
                            key={article.id}
                            href={`/artigos/ler?id=${article.id}`}
                            className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full"
                        >
                            <div className="aspect-video bg-gray-200 relative overflow-hidden">
                                {article.capa ? (
                                    <img
                                        src={article.capa.startsWith('http') ? article.capa : `/novo/${article.capa}`}
                                        alt={article.titulo}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-petrol-100 text-petrol-300">
                                        <span className="text-4xl font-serif">CESE</span>
                                    </div>
                                )}
                            </div>
                            <div className="p-6 flex flex-col flex-1">
                                <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                                    <span className="flex items-center gap-1">
                                        <Calendar size={12} />
                                        {new Date(article.data_publicacao).toLocaleDateString('pt-BR')}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <User size={12} />
                                        {article.autor}
                                    </span>
                                </div>
                                <h4 className="text-xl font-bold text-petrol-900 mb-3 group-hover:text-earth-clay transition-colors line-clamp-2">
                                    {article.titulo}
                                </h4>
                                <p className="text-gray-600 text-sm line-clamp-3 mb-4 flex-1">
                                    {article.resumo}
                                </p>
                                <span className="text-sm font-medium text-petrol-600 flex items-center gap-1 mt-auto">
                                    Ler artigo
                                    <ArrowRight size={16} />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
