'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2, Upload } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { fetchWithAuth } from '@/lib/api';

function EditArticleForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('id');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [formData, setFormData] = useState({
        id: '',
        titulo: '',
        autor: '',
        conteudo: '',
        resumo: '',
        data_publicacao: '',
        destaque: false,
        capa: ''
    });

    const fetchArticle = async () => {
        if (!id) return;
        try {
            const res = await fetchWithAuth(`/novo/api/admin_artigos.php?id=${id}`);
            if (res.ok) {
                const data = await res.json();
                console.log('Dados do artigo:', data); // Debug log

                setFormData({
                    id: data.id || '',
                    titulo: data.titulo || '',
                    autor: data.autor || '',
                    conteudo: data.conteudo || '',
                    resumo: data.resumo || '',
                    // Safe date handling
                    data_publicacao: (data.data_publicacao && typeof data.data_publicacao === 'string')
                        ? data.data_publicacao.split(' ')[0]
                        : '',
                    destaque: Number(data.destaque) === 1,
                    // Ensure capa is set correctly
                    capa: data.capa || data.imagem_capa || ''
                });
            } else {
                alert('Artigo não encontrado');
                router.push('/admin/artigos');
            }
        } catch (error) {
            console.error('Erro ao buscar artigo', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchArticle();
        } else {
            setLoading(false);
        }
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.checked });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];
        const formDataUpload = new FormData();
        formDataUpload.append('file', file);

        setUploading(true);
        try {
            const res = await fetchWithAuth('/novo/api/upload_image.php', {
                method: 'POST',
                body: formDataUpload
            });

            if (res.ok) {
                const data = await res.json();
                setFormData(prev => ({ ...prev, capa: data.url }));
            } else {
                alert('Erro no upload da imagem');
            }
        } catch (error) {
            console.error('Erro de upload', error);
            alert('Erro de conexão no upload');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const token = localStorage.getItem('cese_admin_token');

        try {
            const res = await fetchWithAuth('/novo/api/admin_artigos.php', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    destaque: formData.destaque ? 1 : 0
                })
            });

            if (res.ok) {
                alert('Artigo atualizado com sucesso!');
                router.push('/admin/artigos');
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
        <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl mx-auto overflow-hidden">
            <div className="bg-petrol-900 p-6 flex items-center gap-4 text-white">
                <Link href="/admin/artigos" className="hover:bg-white/10 p-2 rounded-full transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-bold font-serif">Editar Artigo</h1>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                {/* Title & Author */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Título</label>
                        <input
                            type="text"
                            name="titulo"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-petrol-500 outline-none"
                            value={formData.titulo}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Autor</label>
                        <input
                            type="text"
                            name="autor"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-petrol-500 outline-none"
                            value={formData.autor}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                {/* Date & Feature & Image */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Data Publicação</label>
                        <input
                            type="date"
                            name="data_publicacao"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-petrol-500 outline-none"
                            value={formData.data_publicacao}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="space-y-2 flex items-center pt-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                name="destaque"
                                checked={formData.destaque}
                                onChange={handleCheckbox}
                                className="w-5 h-5 text-petrol-900 border-gray-300 rounded focus:ring-petrol-500"
                            />
                            <span className="text-sm font-medium text-gray-700">Marcar como Destaque</span>
                        </label>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Capa do Artigo</label>
                        <div className="flex gap-2">
                            <label className="flex-1 cursor-pointer bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 flex items-center justify-center gap-2 transition-colors">
                                <Upload size={16} />
                                {uploading ? 'Enviando...' : 'Trocar arquivo'}
                                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                            </label>
                        </div>
                        {formData.capa && (
                            <div className="mt-2">
                                <p className="text-xs text-green-600 truncate mb-1">Imagem atual: {formData.capa}</p>
                                <img src={`/novo/${formData.capa}`} alt="Capa" className="h-20 rounded shadow-sm object-cover" />
                            </div>
                        )}
                    </div>
                </div>

                {/* Summary */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Resumo (opcional)</label>
                    <textarea
                        name="resumo"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-petrol-500 outline-none h-20"
                        value={formData.resumo}
                        onChange={handleChange}
                    ></textarea>
                </div>

                {/* Content */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Conteúdo Completo</label>
                    <RichTextEditor
                        value={formData.conteudo}
                        onChange={(content) => setFormData({ ...formData, conteudo: content })}
                        placeholder="Edite o conteúdo do artigo..."
                    />
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                    <Link
                        href="/admin/artigos"
                        className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Cancelar
                    </Link>
                    <Button type="submit" disabled={saving || uploading} className="px-6">
                        {saving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                        Salvar Alterações
                    </Button>
                </div>
            </form>
        </div>
    );
}

export default function EditArticlePage() {
    return (
        <AdminLayout>
            <div className="bg-gray-100 min-h-screen p-4">
                <Suspense fallback={<div className="text-center p-4">Carregando...</div>}>
                    <EditArticleForm />
                </Suspense>
            </div>
        </AdminLayout>
    );
}
