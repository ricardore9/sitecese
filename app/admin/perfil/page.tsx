'use client';

import { useState, useEffect } from 'react';
import { Save, Loader2, Upload, User, Edit2, ArrowLeft, Mail, Shield, CheckCircle } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import { fetchWithAuth } from '@/lib/api';

export default function ProfilePage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const [formData, setFormData] = useState({
        id: '',
        nome: '',
        email: '',
        confirmarEmail: '',
        senha: '',
        confirmarSenha: '',
        nivel: '',
        foto: ''
    });

    const [validationError, setValidationError] = useState('');
    const [originalEmail, setOriginalEmail] = useState('');

    useEffect(() => {
        const storedUser = localStorage.getItem('cese_admin_user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            // Use stored name as initial fallback
            setFormData((prev: any) => ({ ...prev, nome: user.nome, email: user.email }));
            setOriginalEmail(user.email);
            fetchUser(user.id);
        } else {
            window.location.href = '/novo/admin/login';
        }
    }, []);

    const fetchUser = async (id: string) => {
        try {
            const res = await fetchWithAuth(`/novo/api/admin_users.php?id=${id}`);
            if (res.ok) {
                const data = await res.json();
                setOriginalEmail(data.email);
                setFormData({
                    ...data,
                    confirmarEmail: data.email,
                    senha: '',
                    confirmarSenha: '',
                    foto: data.foto || ''
                });
            }
        } catch (error) {
            console.error('Erro ao buscar perfil', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev: any) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];
        const uploadData = new FormData();
        uploadData.append('file', file);

        setUploading(true);
        try {
            const res = await fetchWithAuth('/novo/api/upload_image.php', {
                method: 'POST',
                body: uploadData
            });

            if (res.ok) {
                const data = await res.json();
                setFormData((prev: any) => ({ ...prev, foto: data.url }));
            } else {
                try {
                    const errorData = await res.json();
                    alert('Erro no upload: ' + (errorData.message || 'Desconhecido'));
                } catch(e) {
                    alert('Erro no upload da imagem. O servidor retornou: ' + res.status);
                }
            }
        } catch (error: any) {
            console.error('Erro de upload', error);
            alert('Erro de conexão no upload: ' + error.message);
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
                alert('Perfil atualizado! Por favor, faça login novamente.');
                localStorage.removeItem('cese_admin_token');
                localStorage.removeItem('cese_admin_user');
                window.location.href = '/novo/admin/login';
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
            <AdminLayout>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-petrol-900" size={32} />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="max-w-4xl mx-auto">
                {!isEditing ? (
                    /* VIEW MODE */
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                        <div className="bg-petrol-900 h-32 relative">
                            <div className="absolute -bottom-12 left-8 p-1 bg-white rounded-2xl shadow-lg">
                                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-50 flex items-center justify-center">
                                    {formData.foto ? (
                                        <img src={`/novo/${formData.foto}`} alt="Foto" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={40} className="text-gray-300" />
                                    )}
                                </div>
                            </div>
                        </div>
                        
                        <div className="pt-16 px-8 pb-8">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">{formData.nome}</h1>
                                    <p className="text-petrol-600 font-medium flex items-center gap-1.5 mt-1">
                                        <Shield size={14} />
                                        Nível: <span className="uppercase">{formData.nivel}</span>
                                    </p>
                                </div>
                                <Button onClick={() => setIsEditing(true)} variant="outline" className="gap-2">
                                    <Edit2 size={16} /> Editar Perfil
                                </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">E-mail de Acesso</p>
                                    <p className="text-gray-700 font-medium flex items-center gap-2">
                                        <Mail size={16} className="text-petrol-400" />
                                        {formData.email}
                                    </p>
                                </div>
                                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Status da Conta</p>
                                    <p className="text-green-600 font-medium flex items-center gap-2">
                                        <CheckCircle size={16} />
                                        Ativa e Segura
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* EDIT MODE */
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
                        <div className="bg-petrol-900 p-6 flex items-center justify-between text-white">
                            <div className="flex items-center gap-3">
                                <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                                    <ArrowLeft size={20} />
                                </button>
                                <h1 className="text-lg font-bold">Editar Meu Perfil</h1>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-8">
                            {/* Nome e Email Lado a Lado */}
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

                                {/* Confirmação de Email Opcional */}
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

                            {/* Senha e Confirmação */}
                            <div className="space-y-6 pt-4 border-t border-gray-50">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                    
                                    {formData.senha && (
                                        <div className="space-y-2 animate-in fade-in slide-in-from-left-2 duration-200">
                                            <label className="text-sm font-bold text-gray-700">Confirmar Nova Senha</label>
                                            <input
                                                type="password"
                                                name="confirmarSenha"
                                                autoComplete="new-password"
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
                                                placeholder="Repita a nova senha"
                                                value={formData.confirmarSenha}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Foto */}
                            <div className="space-y-3 pt-4 border-t border-gray-50">
                                <label className="text-sm font-bold text-gray-700">Sua Foto de Perfil</label>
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

                            {validationError && (
                                <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold border border-red-100 flex items-center gap-2">
                                    <Shield size={16} />
                                    {validationError}
                                </div>
                            )}

                            <div className="pt-6 flex justify-end gap-3 border-t border-gray-100">
                                <Button type="button" variant="ghost" onClick={() => setIsEditing(false)} disabled={saving}>
                                    Cancelar
                                </Button>
                                <Button type="submit" disabled={saving || uploading} className="px-8 shadow-lg shadow-petrol-100">
                                    {saving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                                    Salvar Perfil
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
