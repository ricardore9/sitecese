'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import Link from 'next/link';
import { Video, FileText, Plus, Book, Users } from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';

export default function AdminDashboard() {
    const router = useRouter();
    const [stats, setStats] = useState({
        videos: 0,
        artigos: 0,
        versiculos: 0,
        usuarios_pv: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('cese_admin_user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            if (user.nivel === 'membro' || user.nivel === 'visitante') {
                router.replace('/admin/perfil');
                return;
            }
        }

        const fetchStats = async () => {
            try {
                // Fetch videos count
                const resVideos = await fetchWithAuth('/novo/api/admin_sermoes.php');
                const videos = await resVideos.json();

                // Fetch articles count
                const resArticles = await fetchWithAuth('/novo/api/admin_artigos.php');
                const articles = await resArticles.json();

                // Fetch Bible stats
                const resBible = await fetchWithAuth('/novo/api/admin_pv_stats.php');
                const bibleData = await resBible.json();

                setStats({
                    videos: Array.isArray(videos) ? videos.length : 0,
                    artigos: Array.isArray(articles) ? articles.length : 0,
                    versiculos: bibleData.total_versiculos || 0,
                    usuarios_pv: bibleData.total_usuarios || 0
                });
            } catch (error) {
                console.error('Erro ao carregar estatísticas', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    return (
        <AdminLayout>
            {/* Dashboard Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-earth-clay flex items-center justify-between">
                    <div>
                        <h3 className="text-gray-500 text-sm uppercase font-bold">Total de Vídeos</h3>
                        <p className="text-3xl font-bold text-petrol-900 mt-2">
                            {loading ? '...' : stats.videos}
                        </p>
                    </div>
                    <div className="text-earth-clay opacity-20">
                        <Video size={48} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500 flex items-center justify-between">
                    <div>
                        <h3 className="text-gray-500 text-sm uppercase font-bold">Total de Artigos</h3>
                        <p className="text-3xl font-bold text-petrol-900 mt-2">
                            {loading ? '...' : stats.artigos}
                        </p>
                    </div>
                    <div className="text-blue-500 opacity-20">
                        <FileText size={48} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500 flex items-center justify-between">
                    <div>
                        <h3 className="text-gray-500 text-sm uppercase font-bold">Versículos Lidos</h3>
                        <p className="text-3xl font-bold text-petrol-900 mt-2">
                            {loading ? '...' : stats.versiculos.toLocaleString()}
                        </p>
                    </div>
                    <div className="text-green-500 opacity-20">
                        <Book size={48} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-petrol-500 flex items-center justify-between">
                    <div>
                        <h3 className="text-gray-500 text-sm uppercase font-bold">Leitores Ativos</h3>
                        <p className="text-3xl font-bold text-petrol-900 mt-2">
                            {loading ? '...' : stats.usuarios_pv}
                        </p>
                    </div>
                    <div className="text-petrol-500 opacity-20">
                        <Users size={48} />
                    </div>
                </div>
            </div>

            {/* Quick Action */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-bold mb-4">Adicionar Novo Conteúdo</h3>
                <div className="flex gap-4 flex-wrap">
                    <Link href="/admin/sermoes/novo" className="px-4 py-2 bg-petrol-900 text-white rounded hover:bg-petrol-800 transition-colors flex items-center gap-2">
                        <Plus size={18} /> Novo Vídeo
                    </Link>
                    <Link href="/admin/artigos/novo" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center gap-2">
                        <Plus size={18} /> Novo Artigo
                    </Link>
                </div>
            </div>
        </AdminLayout>
    );
}
