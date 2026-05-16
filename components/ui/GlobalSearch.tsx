'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, X, BookOpen, Video, FileText, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface GlobalSearchProps {
    isOpen: boolean;
    onClose: () => void;
}

// Índice estático de páginas fixas do site
const STATIC_PAGES = [
    { title: 'Página Inicial', url: '/', keywords: ['home', 'inicio', 'principal', 'igreja', 'cese', 'assunção', 'assuncao', 'são bernardo do campo', 'sao bernardo do campo', 'sbc'] },
    { title: 'Sobre Nós', url: '/sobre', keywords: ['historia', 'quem somos', 'lideranca', 'sobre', 'crenças', 'visao', 'valores', 'assunção', 'assuncao', 'são bernardo do campo', 'sbc'] },
    { title: 'Estudos e Artigos', url: '/artigos', keywords: ['estudos', 'artigos', 'blog', 'textos', 'edificação', 'edificacao'] },
    { title: 'Agenda', url: '/agenda', keywords: ['eventos', 'agenda', 'calendario', 'cultos', 'programação', 'programacao'] },
    { title: 'Mensagens e Sermões', url: '/#sermons', keywords: ['mensagens', 'sermoes', 'videos', 'pregações', 'pregacoes', 'palavras', 'culto ao vivo'] },
    { title: 'Planeje sua Visita', url: '/visita', keywords: ['visita', 'localizacao', 'localização', 'endereço', 'endereco', 'horarios', 'mapa', 'assunção', 'assuncao', 'são bernardo do campo', 'sao bernardo do campo', 'sbc', 'como chegar'] },
    { title: 'Jesus', url: '/jesus', keywords: ['jesus', 'salvacao', 'evangelho', 'salvação', 'cruz', 'cristo'] }
];

export function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [results, setResults] = useState<{
        pages: typeof STATIC_PAGES;
        articles: any[];
        sermons: any[];
    }>({ pages: [], articles: [], sermons: [] });

    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Focar no input quando abrir
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            document.body.style.overflow = 'hidden'; // Previne scroll da página atrás
        } else {
            document.body.style.overflow = 'auto';
            setSearchTerm('');
            setResults({ pages: [], articles: [], sermons: [] });
        }
        return () => { document.body.style.overflow = 'auto'; };
    }, [isOpen]);

    // Lógica de busca com Debounce
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm.trim().length >= 2) {
                performSearch(searchTerm);
            } else {
                setResults({ pages: [], articles: [], sermons: [] });
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const performSearch = async (term: string) => {
        setIsSearching(true);
        const lowerTerm = term.toLowerCase();

        // 1. Busca Estática (em memória)
        const matchedPages = STATIC_PAGES.filter(page => 
            page.title.toLowerCase().includes(lowerTerm) || 
            page.keywords.some(kw => kw.includes(lowerTerm))
        );

        // 2. Busca na API (Artigos e Sermões)
        let matchedArticles = [];
        let matchedSermons = [];

        try {
            const [artigosRes, sermoesRes] = await Promise.all([
                fetch(`/novo/api/admin_artigos.php?busca=${encodeURIComponent(term)}`),
                fetch(`/novo/api/admin_sermoes.php?busca=${encodeURIComponent(term)}`)
            ]);

            if (artigosRes.ok) matchedArticles = await artigosRes.json();
            if (sermoesRes.ok) matchedSermons = await sermoesRes.json();
        } catch (error) {
            console.error('Erro na busca da API:', error);
        }

        setResults({
            pages: matchedPages,
            articles: matchedArticles.slice(0, 5), // Limitando a 5 resultados
            sermons: matchedSermons.slice(0, 5)
        });
        setIsSearching(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center pt-16 md:pt-32 px-4 animate-in fade-in duration-200">
            {/* Background overlay */}
            <div 
                className="absolute inset-0 bg-petrol-900/60 backdrop-blur-sm" 
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Search Container */}
            <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in slide-in-from-top-4 duration-300">
                {/* Search Header/Input */}
                <div className="flex items-center px-6 py-4 border-b border-gray-100">
                    <Search className="text-petrol-500 w-6 h-6 mr-3" />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Buscar por artigos, mensagens, páginas..."
                        className="flex-1 text-xl outline-none text-petrol-900 placeholder:text-gray-400 bg-transparent"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => { if(e.key === 'Escape') onClose(); }}
                    />
                    <button 
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors ml-2"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Search Results Area */}
                <div className="overflow-y-auto flex-1 p-2 md:p-6 bg-gray-50/50">
                    {searchTerm.length < 2 ? (
                        <div className="text-center py-12 text-gray-400">
                            <Search className="w-12 h-12 mx-auto mb-3 opacity-20" />
                            <p>Digite pelo menos 2 letras para buscar...</p>
                        </div>
                    ) : isSearching ? (
                        <div className="flex justify-center items-center py-12 text-petrol-600">
                            <Loader2 className="w-8 h-8 animate-spin" />
                        </div>
                    ) : (results.pages.length === 0 && results.articles.length === 0 && results.sermons.length === 0) ? (
                        <div className="text-center py-12 text-gray-500">
                            <p>Nenhum resultado encontrado para "{searchTerm}"</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Resultados de Páginas */}
                            {results.pages.length > 0 && (
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 px-4">Páginas do Site</h3>
                                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                                        {results.pages.map((page, idx) => (
                                            <Link 
                                                key={idx} 
                                                href={page.url}
                                                onClick={onClose}
                                                className="flex items-center px-4 py-3 hover:bg-petrol-50 border-b border-gray-50 last:border-0 transition-colors"
                                            >
                                                <FileText className="w-4 h-4 text-petrol-400 mr-3" />
                                                <span className="text-petrol-900 font-medium">{page.title}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Resultados de Artigos */}
                            {results.articles.length > 0 && (
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 px-4">Artigos & Estudos</h3>
                                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                                        {results.articles.map((art) => (
                                            <Link 
                                                key={art.id} 
                                                href={`/artigos/ler?id=${art.id}`}
                                                onClick={onClose}
                                                className="flex flex-col px-4 py-3 hover:bg-petrol-50 border-b border-gray-50 last:border-0 transition-colors"
                                            >
                                                <div className="flex items-center mb-1">
                                                    <BookOpen className="w-4 h-4 text-earth-clay mr-3 shrink-0" />
                                                    <span className="text-petrol-900 font-medium line-clamp-1">{art.titulo}</span>
                                                </div>
                                                <p className="text-xs text-gray-500 ml-7 line-clamp-1">{art.resumo}</p>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Resultados de Sermões */}
                            {results.sermons.length > 0 && (
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 px-4">Mensagens & Sermões</h3>
                                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                                        {results.sermons.map((sermon) => (
                                            <Link 
                                                key={sermon.id} 
                                                href={`/#sermons`} // Foca na secção de sermões (ou se tiver página própria, mudar aqui)
                                                onClick={onClose}
                                                className="flex flex-col px-4 py-3 hover:bg-petrol-50 border-b border-gray-50 last:border-0 transition-colors"
                                            >
                                                <div className="flex items-center mb-1">
                                                    <Video className="w-4 h-4 text-blue-500 mr-3 shrink-0" />
                                                    <span className="text-petrol-900 font-medium line-clamp-1">{sermon.titulo}</span>
                                                </div>
                                                <p className="text-xs text-gray-500 ml-7">Pr. {sermon.pregador}</p>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                
                {/* Footer bar */}
                <div className="bg-gray-100 px-6 py-3 text-xs text-center text-gray-500 border-t border-gray-200">
                    Pressione <kbd className="bg-white border border-gray-300 rounded px-1 pb-0.5 mx-1 font-mono text-gray-600">ESC</kbd> para fechar
                </div>
            </div>
        </div>
    );
}
