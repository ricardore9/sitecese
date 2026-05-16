'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Lock, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

function AdminLoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl');

    console.log('Login Page - callbackUrl:', callbackUrl);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [isRecovering, setIsRecovering] = useState(false);
    const [recoverySuccess, setRecoverySuccess] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setRecoverySuccess('');
        setLoading(true);

        try {
            const res = await fetch('/novo/api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                // Save to localStorage
                localStorage.setItem('cese_admin_token', data.token);
                localStorage.setItem('cese_admin_user', JSON.stringify(data.user));

                // Redirect
                console.log('Login Success - Redirecting to:', callbackUrl || '/admin');
                if (callbackUrl) {
                    // Se o callbackUrl for relativo, Next.js trata. Se for absoluto, router.push lida.
                    router.push(callbackUrl);
                } else {
                    router.push('/admin');
                }
            } else {
                setError(data.message + (data.error ? " Detalhes: " + data.error : ""));
            }
        } catch (err) {
            setError('Erro de conexão com o servidor.');
        } finally {
            setLoading(false);
        }
    };

    const handleRecovery = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setRecoverySuccess('');
        setLoading(true);

        try {
            const res = await fetch('/novo/api/recuperar_senha.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });

            const data = await res.json();

            if (res.ok) {
                setRecoverySuccess(data.message);
                if (data.debug_nova_senha) {
                    // Remove isso em produção
                    console.log("NOVA SENHA (apenas para debug local):", data.debug_nova_senha);
                }
            } else {
                setError(data.message || 'Erro ao solicitar recuperação.');
            }
        } catch (err) {
            setError('Erro de conexão com o servidor.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-petrol-950 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="bg-petrol-900 p-8 text-center">
                    <h1 className="text-2xl font-serif font-bold text-white mb-2">Área Administrativa</h1>
                    <p className="text-petrol-200 text-sm">
                        {isRecovering ? 'Recupere seu acesso' : 'Entre para gerenciar o conteúdo'}
                    </p>
                </div>

                <div className="p-8">
                    {isRecovering ? (
                        <form onSubmit={handleRecovery} className="space-y-6">
                            {error && (
                                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                                    {error}
                                </div>
                            )}
                            {recoverySuccess && (
                                <div className="bg-green-50 text-green-700 text-sm p-3 rounded-lg border border-green-100">
                                    {recoverySuccess}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">E-mail cadastrado</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                    <input
                                        type="email"
                                        required
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-petrol-500 focus:border-transparent outline-none transition-all"
                                        placeholder="admin@igrejacese.com.br"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? 'Enviando...' : 'Recuperar Senha'}
                            </Button>

                            <div className="text-center mt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsRecovering(false);
                                        setError('');
                                        setRecoverySuccess('');
                                    }}
                                    className="text-sm text-petrol-600 hover:text-petrol-800 transition-colors"
                                >
                                    Voltar para o Login
                                </button>
                            </div>
                        </form>
                    ) : (
                        <form onSubmit={handleLogin} className="space-y-6">
                            {error && (
                                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">E-mail</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                    <input
                                        type="email"
                                        required
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-petrol-500 focus:border-transparent outline-none transition-all"
                                        placeholder="admin@igrejacese.com.br"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="text-sm font-medium text-gray-700">Senha</label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsRecovering(true);
                                            setError('');
                                            setRecoverySuccess('');
                                        }}
                                        tabIndex={-1}
                                        className="text-xs text-petrol-600 hover:text-petrol-800 transition-colors"
                                    >
                                        Esqueceu a senha?
                                    </button>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        className="w-full pl-10 pr-12 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-petrol-500 focus:border-transparent outline-none transition-all"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? 'Entrando...' : 'Acessar Painel'}
                            </Button>
                        </form>
                    )}
                </div>

                <div className="bg-gray-50 px-8 py-4 text-center text-xs text-gray-500 border-t border-gray-100">
                    &copy; {new Date().getFullYear()} Igreja CESE. Acesso Restrito.
                </div>
            </div>
        </div>
    );
}

export default function AdminLogin() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-petrol-950 flex items-center justify-center p-4 text-white"><Loader2 className="animate-spin mr-2" size={32} /> Carregando...</div>}>
            <AdminLoginContent />
        </Suspense>
    );
}
