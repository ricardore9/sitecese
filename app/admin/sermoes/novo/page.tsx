'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import { fetchWithAuth } from '@/lib/api';

export default function NewSermon() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        titulo: '',
        pregador: '',
        data_culto: new Date().toISOString().split('T')[0], // Today YYYY-MM-DD
        link_video: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const extractVideoId = (url: string) => {
        // Simple regex to extract ID from youtube URL or return the string if it's already an ID
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : url;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const videoId = extractVideoId(formData.link_video);
        const token = localStorage.getItem('cese_admin_token');

        try {
            const res = await fetchWithAuth('/novo/api/admin_sermoes.php', {
                method: 'POST',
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
                alert('Sermão criado com sucesso!');
                router.push('/admin/sermoes');
            } else {
                const data = await res.json();
                alert(data.message || 'Erro ao criar sermão.');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <div className="flex bg-gray-100 min-h-screen items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl overflow-hidden mb-8">
                    <div className="bg-petrol-900 p-6 flex items-center gap-4 text-white">
                        <Link href="/admin/sermoes" className="hover:bg-white/10 p-2 rounded-full transition-colors">
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="text-xl font-bold font-serif">Novo Sermão</h1>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Título da Mensagem</label>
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
                                <label className="text-sm font-medium text-gray-700">Pregador</label>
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
                                <label className="text-sm font-medium text-gray-700">Data do Culto</label>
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
                            <Button type="submit" disabled={loading} className="px-6">
                                {loading ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                                Salvar Sermão
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
