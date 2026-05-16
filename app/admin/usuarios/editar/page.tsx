'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2, Upload, Book, Droplet, Star, Flame, User, Shield, Mail, CheckCircle } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import { fetchWithAuth } from '@/lib/api';

function EditUserForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('id');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [validationError, setValidationError] = useState('');
    const [originalEmail, setOriginalEmail] = useState('');

    const [formData, setFormData] = useState({
        id: '',
        nome: '',
        email: '',
        confirmarEmail: '',
        senha: '',
        confirmarSenha: '',
        nivel: 'pastor',
        foto: '',
        xp_acumulado: 0,
        nivel_espiritual: 'Semente',
        ofensiva_dias: 0,
        total_versiculos: 0,
        total_dias_acesso: 0
    });

    useEffect(() => {
        if (id) fetchUser();
    }, [id]);

    const fetchUser = async () => {
        try {
            const res = await fetchWithAuth(`/novo/api/admin_users.php?id=${id}`);
            if (res.ok) {
                const data = await res.json();
                setOriginalEmail(data.email);
                setFormData({
                    ...data,
                    senha: '',
                    confirmarEmail: data.email,
                    confirmarSenha: '',
                    xp_acumulado: parseInt(data.xp_acumulado) || 0,
                    ofensiva_dias: parseInt(data.ofensiva_dias) || 0,
                    total_versiculos: parseInt(data.total_versiculos) || 0,
                    total_dias_acesso: parseInt(data.total_dias_acesso) || 0
                });
            } else {
                alert('Usuário não encontrado');
                router.push('/admin/usuarios');
            }
        } catch (error) {
            console.error('Erro ao buscar usuário', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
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
                setFormData((prev: any) => ({ ...prev, foto: data.url }));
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

    const validatePassword = (pass: string, name: string) => {
        if (!pass) return null;
        if (pass.length < 6) return 'A senha deve ter pelo menos 6 caracteres.';
        const isRepeating = /^(\d)\1+$/.test(pass);
        let isSequential = true;
        let isReverseSequential = true;
        for (let i = 0; i < pass.length - 1; i++) {
            if (parseInt(pass[i+1]) !== parseInt(pass[i]) + 1) isSequential = false;
            if (parseInt(pass[i+1]) !== parseInt(pass[i]) - 1) isReverseSequential = false;
        }
        if (isRepeating || isSequential || isReverseSequential) return 'A senha não pode ser uma sequência simples de números.';
        if (name && pass.toLowerCase().includes(name.split(' ')[0].toLowerCase())) return 'A senha não pode conter parte do seu nome.';
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationError('');

        if (formData.email !== originalEmail && formData.email !== formData.confirmarEmail) {
            setValidationError('Os e-mails informados não coincidem.');
            return;
        }
        
        if (formData.senha && formData.senha !== formData.confirmarSenha) {
            setValidationError('As senhas informadas não coincidem.');
            return;
        }

        const passError = validatePassword(formData.senha, formData.nome);
        if (passError) {
            setValidationError(passError);
            return;
        }

        setSaving(true);

        try {
            const res = await fetchWithAuth('/novo/api/admin_users.php', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                alert('Usuário atualizado com sucesso!');
                router.push('/admin/usuarios');
            } else {
                const data = await res.json();
                alert(data.message || 'Erro ao atualizar.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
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
        <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-petrol-900 p-6 flex items-center justify-between text-white">
                    <div className="flex items-center gap-3">
                        <Link href="/admin/usuarios" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="text-lg font-bold">Editar Usuário</h1>
                    </div>
                    <div className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider">
                        ID: {formData.id}
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    {/* Linha 1: Nome e Email */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Nome Completo</label>
                            <input
                                type="text"
                                name="nome"
                                required
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
                                value={formData.nome}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Email</label>
                            <input
                                type="email"
                                name="email"
                                required
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Confirmação de Email (Condicional) */}
                        {formData.email !== originalEmail && (
                            <div className="md:col-span-2 p-4 bg-blue-50 border border-blue-100 rounded-xl animate-in fade-in zoom-in duration-200">
                                <label className="text-sm font-bold text-blue-900 block mb-2">Confirme o Novo E-mail</label>
                                <input
                                    type="email"
                                    name="confirmarEmail"
                                    required
                                    className="w-full px-4 py-2.5 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Digite o e-mail novamente"
                                    value={formData.confirmarEmail}
                                    onChange={handleChange}
                                />
                            </div>
                        )}
                    </div>

                    {/* Senha e Nível */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-50">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Nova Senha (Opcional)</label>
                            <input
                                type="password"
                                name="senha"
                                autoComplete="new-password"
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
                                placeholder="Deixe em branco para manter"
                                value={formData.senha}
                                onChange={handleChange}
                            />
                            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Mínimo 6 caracteres</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Nível de Acesso</label>
                            <select
                                name="nivel"
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-white"
                                value={formData.nivel}
                                onChange={handleChange}
                            >
                                <option value="membro">Membro (Leitura Bíblica)</option>
                                <option value="visitante">Visitante (Futuro Membro)</option>
                                <option value="pastor">Pastor (Conteúdo)</option>
                                <option value="master">Master (Admin Total)</option>
                            </select>
                        </div>

                        {/* Confirmação de Senha (Condicional) */}
                        {formData.senha && (
                            <div className="md:col-span-2 p-4 bg-orange-50 border border-orange-100 rounded-xl animate-in fade-in slide-in-from-top-2 duration-200">
                                <label className="text-sm font-bold text-orange-900 block mb-2">Confirme a Nova Senha</label>
                                <input
                                    type="password"
                                    name="confirmarSenha"
                                    autoComplete="new-password"
                                    className="w-full px-4 py-2.5 border border-orange-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                                    placeholder="Repita a nova senha"
                                    value={formData.confirmarSenha}
                                    onChange={handleChange}
                                />
                            </div>
                        )}
                    </div>

                    {/* Foto */}
                    <div className="space-y-3 pt-4 border-t border-gray-50">
                        <label className="text-sm font-bold text-gray-700">Foto do Usuário</label>
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 border-2 border-gray-200 shadow-inner">
                                {formData.foto ? (
                                    <img src={`/novo/${formData.foto}`} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center w-full h-full text-gray-300">
                                        <User size={32} />
                                    </div>
                                )}
                            </div>
                            <label className="cursor-pointer bg-white border-2 border-dashed border-gray-300 rounded-2xl px-6 py-4 text-sm text-gray-600 hover:border-petrol-500 hover:text-petrol-600 transition-all flex flex-col items-center gap-1">
                                <Upload size={20} />
                                <span className="font-bold">{uploading ? 'Enviando...' : 'Carregar nova foto'}</span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                            </label>
                        </div>
                    </div>

                    {/* Estatísticas Palavra Viva */}
                    <div className="pt-8 border-t border-gray-100">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="p-2 bg-petrol-100 rounded-lg text-petrol-600">
                                <Book size={20} />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">Progresso no Projeto Palavra Viva</h2>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-600 flex items-center gap-2">
                                    <Droplet size={14} className="text-petrol-500" /> XP Acumulado (Gotas)
                                </label>
                                <input
                                    type="number"
                                    name="xp_acumulado"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-white"
                                    value={formData.xp_acumulado}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-600 flex items-center gap-2">
                                    <Star size={14} className="text-earth-clay" /> Nível Espiritual
                                </label>
                                <select
                                    name="nivel_espiritual"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-white"
                                    value={formData.nivel_espiritual}
                                    onChange={handleChange}
                                >
                                    <option value="Semente">Semente</option>
                                    <option value="Boa Terra">Boa Terra</option>
                                    <option value="Broto Crescente">Broto Crescente</option>
                                    <option value="Raiz Profunda">Raiz Profunda</option>
                                    <option value="Árvore Frutífera">Árvore Frutífera</option>
                                </select>
                            </div>
                            
                            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                                <div className="p-2 bg-orange-50 rounded-lg text-orange-500">
                                    <Flame size={20} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ofensiva Atual</p>
                                    <p className="text-lg font-bold text-gray-900">{formData.ofensiva_dias} Dias</p>
                                </div>
                            </div>
                            
                            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                                <div className="p-2 bg-blue-50 rounded-lg text-blue-500">
                                    <CheckCircle size={20} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Acessos Totais</p>
                                    <p className="text-lg font-bold text-gray-900">{formData.total_dias_acesso} Dias</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {validationError && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold border border-red-100 flex items-center gap-2">
                            <Shield size={16} />
                            {validationError}
                        </div>
                    )}

                    <div className="pt-6 flex justify-end gap-3 border-t border-gray-100">
                        <Link
                            href="/admin/usuarios"
                            className="px-6 py-2.5 text-gray-500 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            Cancelar
                        </Link>
                        <Button type="submit" disabled={saving || uploading} className="px-8 shadow-lg shadow-petrol-100">
                            {saving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                            Salvar Alterações
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function EditUserPage() {
    return (
        <AdminLayout>
            <Suspense fallback={<div className="text-center p-4">Carregando...</div>}>
                <EditUserForm />
            </Suspense>
        </AdminLayout>
    );
}
