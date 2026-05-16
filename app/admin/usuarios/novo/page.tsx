'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2, Upload, User, Shield, Mail } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import { fetchWithAuth } from '@/lib/api';

export default function NewUserPage() {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [validationError, setValidationError] = useState('');

    const [formData, setFormData] = useState({
        nome: '',
        email: '',
        confirmarEmail: '',
        senha: '',
        confirmarSenha: '',
        nivel: 'membro',
        foto: ''
    });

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

        if (formData.email !== formData.confirmarEmail) {
            setValidationError('Os e-mails informados não coincidem.');
            return;
        }
        
        if (formData.senha !== formData.confirmarSenha) {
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
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                alert('Usuário criado com sucesso!');
                router.push('/admin/usuarios');
            } else {
                const data = await res.json();
                alert(data.message || 'Erro ao criar usuário.');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <AdminLayout>
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="bg-petrol-900 p-6 flex items-center gap-4 text-white">
                        <Link href="/admin/usuarios" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="text-lg font-bold">Cadastrar Novo Usuário</h1>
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
                                    placeholder="Ex: João Silva"
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
                                    value={formData.nome}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Email Principal</label>
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    placeholder="email@exemplo.com"
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Confirmação de Email */}
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-sm font-bold text-gray-700">Confirmar Email</label>
                                <input
                                    type="email"
                                    name="confirmarEmail"
                                    required
                                    placeholder="Digite o e-mail novamente"
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
                                    value={formData.confirmarEmail}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {/* Senha e Nível */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-50">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Senha de Acesso</label>
                                <input
                                    type="password"
                                    name="senha"
                                    required
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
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

                            {/* Confirmação de Senha */}
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-sm font-bold text-gray-700">Confirmar Senha</label>
                                <input
                                    type="password"
                                    name="confirmarSenha"
                                    required
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-petrol-500 outline-none bg-gray-50/50"
                                    value={formData.confirmarSenha}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {/* Foto */}
                        <div className="space-y-3 pt-4 border-t border-gray-50">
                            <label className="text-sm font-bold text-gray-700">Foto do Perfil</label>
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
                                    <span className="font-bold">{uploading ? 'Enviando...' : 'Carregar foto'}</span>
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
                            <Link
                                href="/admin/usuarios"
                                className="px-6 py-2.5 text-gray-500 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                Cancelar
                            </Link>
                            <Button type="submit" disabled={saving || uploading} className="px-8 shadow-lg shadow-petrol-100">
                                {saving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                                Criar Usuário
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
