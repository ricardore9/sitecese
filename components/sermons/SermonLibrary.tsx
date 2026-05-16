'use client';

import { useState, useEffect } from 'react';
import { sermons } from '@/lib/data/sermons';
import { Play, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function SermonLibrary() {
    const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
    const [sermonsList, setSermonsList] = useState(sermons); // Default to static data initially
    const [loading, setLoading] = useState(true);

    // Fetch from PHP API on client side
    useEffect(() => {
        const fetchSermons = async () => {
            try {
                // In production (subdirectory), fetch from /novo/api/sermoes.php
                // In development, we might need a full URL or proxy, but let's assume relative for now
                const response = await fetch('/novo/api/sermoes.php');
                if (!response.ok) throw new Error('Falha ao buscar dados');

                const data = await response.json();

                // Transform PHP DB format to Component format if needed
                // DB: id, titulo, pregador, data_culto, link_video
                if (data && Array.isArray(data) && data.length > 0) {
                    const mappedSermons = data.map((item: any) => ({
                        id: item.id.toString(),
                        title: item.titulo,
                        preacher: item.pregador,
                        date: item.data_culto,
                        youtubeId: item.link_video,
                        thumbnail: `https://img.youtube.com/vi/${item.link_video}/maxresdefault.jpg`
                    }));
                    setSermonsList(mappedSermons);
                }
            } catch (error) {
                console.error("Erro ao carregar sermões do banco:", error);
                // Fallback to static data is easy because we initialized state with it
            } finally {
                setLoading(false);
            }
        };

        fetchSermons();
    }, []);

    return (
        <section className="py-24 bg-petrol-50" id="sermons">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-serif font-bold text-petrol-900">Mensagens de Deus para sua vida</h2>
                        <p className="text-petrol-700">Assista ou ouça onde estiver.</p>
                    </div>
                    <div>
                        <a 
                            href="https://www.youtube.com/@IgrejaCESE" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold transition-colors inline-block"
                        >
                            Ver Canal
                        </a>
                    </div>
                </div>

                {/* Horizontal Scroll Container */}
                <div className="relative group">
                    <div className="flex gap-6 overflow-x-auto pb-8 snap-x scrollbar-hide">
                        {sermonsList.map((sermon) => (
                            <div
                                key={sermon.id}
                                className="flex-none w-[300px] md:w-[350px] snap-center group/card cursor-pointer"
                                onClick={() => setSelectedVideo(sermon.youtubeId)}
                            >
                                <div className="relative aspect-video rounded-xl overflow-hidden mb-4 shadow-md bg-gray-200">
                                    <img
                                        src={sermon.thumbnail}
                                        alt={sermon.title}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-black/20 group-hover/card:bg-black/40 transition-colors flex items-center justify-center">
                                        <div className="bg-white/20 backdrop-blur-sm p-4 rounded-full border border-white/50 group-hover/card:scale-110 transition-transform">
                                            <Play fill="white" className="text-white ml-1" size={24} />
                                        </div>
                                    </div>
                                </div>
                                <h3 className="font-bold text-petrol-900 text-lg leading-tight group-hover/card:text-petrol-600 transition-colors">
                                    {sermon.title}
                                </h3>
                                <p className="text-sm text-petrol-500 mt-1">{sermon.preacher} • {new Date(sermon.date).toLocaleDateString('pt-BR')}</p>
                            </div>
                        ))}
                    </div>

                    {/* Gradient Fade for Scroll Hint */}
                    <div className="absolute right-0 top-0 bottom-8 w-24 bg-gradient-to-l from-petrol-50 to-transparent pointer-events-none md:block hidden" />
                </div>
            </div>

            {/* Video Modal */}
            <AnimatePresence>
                {selectedVideo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
                        onClick={() => setSelectedVideo(null)}
                    >
                        <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg shadow-2xl overflow-hidden">
                            <button
                                onClick={() => setSelectedVideo(null)}
                                className="absolute top-4 right-4 z-10 text-white/50 hover:text-white bg-black/20 p-2 rounded-full backdrop-blur-md"
                            >
                                <X size={24} />
                            </button>
                            <iframe
                                src={`https://www.youtube.com/embed/${selectedVideo}?autoplay=1`}
                                title="YouTube video player"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full"
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
