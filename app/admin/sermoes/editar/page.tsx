'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import { fetchWithAuth } from '@/lib/api';

function EditForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('id');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        id: '',
        titulo: '',
        pregador: '',
        data_culto: '',
        link_video: ''
    });

    const fetchVideo = async () => {
        if (!id) return;
        try {
            const res = await fetchWithAuth(`/novo/api/admin_sermoes.php?id=${id}`);
            if (res.ok) {
                const data = await res.json();
                setFormData(data);
            } else {
                alert('Vídeo não encontrado');
                router.push('/admin/sermoes');
            }
        } catch (error) {
            console.error('Erro ao buscar vídeo', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchVideo();
        } else {
            setLoading(false); // No ID, maybe redirect?
        }
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const extractVideoId = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : url;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const videoId = extractVideoId(formData.link_video);
        const token = localStorage.getItem('cese_admin_token');

        try {
            const res = await fetchWithAuth('/novo/api/admin_sermoes.php', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    link_video: videoId
                })
            });

            if (res.ok) {
                alert('Vídeo atualizado com sucesso!');
                router.push('/admin/sermoes');
            } else {
                const data = await res.json();
                alert(data.message || 'Erro ao atualizar.');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="animate-spin text-petrol-900" size={32} />
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl overflow-hidden mb-8">
            <div className="bg-petrol-900 p-6 flex items-center gap-4 text-white">
                <Link href="/admin/sermoes" className="hover:bg-white/10 p-2 rounded-full transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-bold font-serif">Editar Vídeo</h1>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Título do Vídeo/Sermão</label>
                        <input
                            type="text"
                            name="titulo"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-petrol-500 outline-none"
                            placeholder="Ex: A Fidelidade de Deus"
                            value={formData.titulo}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Pregador / Autor</label>
                        <input
                            type="text"
                            name="pregador"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-petrol-500 outline-none"
                            placeholder="Ex: Pr. Daniel"
                            value={formData.pregador}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Data</label>
                        <input
                            type="date"
                            name="data_culto"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-petrol-500 outline-none"
                            value={formData.data_culto}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Link do YouTube (ou ID)</label>
                        <input
                            type="text"
                            name="link_video"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-petrol-500 outline-none"
                            placeholder="https://youtu.be/..."
                            value={formData.link_video}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                    <Link
                        href="/admin/sermoes"
                        className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Cancelar
                    </Link>
                    <Button type="submit" disabled={saving} className="px-6">
                        {saving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                        Salvar Alterações
                    </Button>
                </div>
            </form>
        </div>
    );
}

export default function EditVideoPage() {
    return (
        <AdminLayout>
            <div className="flex bg-gray-100 min-h-screen items-center justify-center p-4">
                <Suspense fallback={<div className="text-center p-4">Carregando...</div>}>
                    <EditForm />
                </Suspense>
            </div>
        </AdminLayout>
    );
}
