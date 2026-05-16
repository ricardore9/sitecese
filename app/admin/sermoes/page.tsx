'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trash2, Plus, Calendar, Video, Edit } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { fetchWithAuth } from '@/lib/api';

interface Sermon {
    id: string;
    titulo: string;
    pregador: string;
    data_culto: string;
    link_video: string;
}

export default function AdminSermoes() {
    const [sermons, setSermons] = useState<Sermon[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchSermons = async () => {
        try {
            const res = await fetchWithAuth('/novo/api/admin_sermoes.php');
            const data = await res.json();
            if (Array.isArray(data)) {
                setSermons(data);
            }
        } catch (error) {
            console.error('Erro ao buscar sermões', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSermons();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este sermão?')) return;

        const token = localStorage.getItem('cese_admin_token');
        try {
            const res = await fetchWithAuth(`/novo/api/admin_sermoes.php?id=${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                fetchSermons(); // Reload list
            } else {
                alert('Erro ao excluir');
            }
        } catch (error) {
            console.error('Erro ao excluir', error);
        }
    };

    return (
        <AdminLayout>
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold font-serif text-petrol-900">Gerenciar Sermões</h1>
                    <Link
                        href="/admin/sermoes/novo"
                        className="bg-petrol-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-petrol-800 transition-colors"
                    >
                        <Plus size={20} />
                        Novo Sermão
                    </Link>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 font-medium text-gray-600">Título</th>
                                <th className="p-4 font-medium text-gray-600">Pregador</th>
                                <th className="p-4 font-medium text-gray-600">Data</th>
                                <th className="p-4 font-medium text-gray-600 w-24">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={4} className="p-8 text-center text-gray-500">Carregando...</td></tr>
                            ) : sermons.length === 0 ? (
                                <tr><td colSpan={4} className="p-8 text-center text-gray-500">Nenhum sermão encontrado.</td></tr>
                            ) : (
                                sermons.map((sermon) => (
                                    <tr key={sermon.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4">
                                            <div className="font-medium text-petrol-900">{sermon.titulo}</div>
                                            <a
                                                href={`https://youtu.be/${sermon.link_video}`}
                                                target="_blank"
                                                className="text-xs text-blue-500 hover:underline flex items-center gap-1 mt-1"
                                            >
                                                <Video size={12} /> Ver vídeo
                                            </a>
                                        </td>
                                        <td className="p-4 text-gray-600">{sermon.pregador}</td>
                                        <td className="p-4 text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} />
                                                {new Date(sermon.data_culto).toLocaleDateString('pt-BR')}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <Link
                                                    href={`/admin/sermoes/editar?id=${sermon.id}`}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit size={18} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(sermon.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Excluir"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-8">
                    <Link href="/admin" className="text-gray-500 hover:text-gray-900">
                        &larr; Voltar ao Dashboard
                    </Link>
                </div>
            </div>
        </AdminLayout>
    );
}
