'use client';
import { useState, useEffect } from 'react';
import { Flame, Droplet, ChevronRight, Book, Loader2, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function DashboardPV() {
    const router = useRouter();
    const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Palavra Viva";
    const API_BASE = 'https://igrejacese.com.br/novo/api/pv';

    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState<any>({
        nome: "",
        nivel_espiritual: "Semente",
        xp_acumulado: 0,
        ofensiva_dias: 0,
        total_dias_acesso: 0,
        total_versiculos: 0,
        foto: null,
        plano: null
    });

    useEffect(() => {
        const tokenGuardado = localStorage.getItem('cese_admin_token');
        if (!tokenGuardado) {
            router.push('/admin/login?callbackUrl=/pv');
            return;
        }

        const carregarDados = async () => {
            try {
                // Pre-load from localStorage for instant name display
                const storedUser = localStorage.getItem('cese_admin_user');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    setUserData((prev: any) => ({
                        ...prev,
                        nome: user.nome.split(' ')[0],
                        foto: user.foto || null,
                        nivel_espiritual: user.nivel_espiritual || "Semente",
                        xp_acumulado: parseInt(user.xp_acumulado) || 0,
                        ofensiva_dias: parseInt(user.ofensiva_dias) || 0,
                        total_dias_acesso: parseInt(user.total_dias_acesso) || 0
                    }));
                }

                const res = await fetch(`${API_BASE}/leitura_v5.php?action=status&t=${Date.now()}`, {
                    headers: { 'Authorization': `Bearer ${tokenGuardado}` }
                });
                
                if(res.status === 401) {
                    router.push('/admin/login?callbackUrl=/pv');
                    return;
                }

                const data = await res.json();
                if (data && data.nome) {
                    setUserData((prev: any) => {
                        const newData = {
                            ...prev,
                            nome: data.nome.split(' ')[0], 
                            nivel_espiritual: data.nivel_espiritual || "Semente",
                            xp_acumulado: parseInt(data.xp_acumulado) || 0,
                            ofensiva_dias: parseInt(data.ofensiva_dias) || 0,
                            total_dias_acesso: parseInt(data.total_dias_acesso) || 0,
                            total_versiculos: parseInt(data.total_versiculos) || 0,
                            foto: data.foto || null,
                            plano: data.plano || null
                        };

                        // Sync back to localStorage so pre-load is fresh next time
                        const storedUser = localStorage.getItem('cese_admin_user');
                        if (storedUser) {
                            const user = JSON.parse(storedUser);
                            localStorage.setItem('cese_admin_user', JSON.stringify({
                                ...user,
                                nome: data.nome, // Keep full name in storage
                                foto: data.foto,
                                nivel_espiritual: data.nivel_espiritual,
                                xp_acumulado: data.xp_acumulado
                            }));
                        }

                        return newData;
                    });
                }
            } catch (err) {
                console.error("Erro ao carregar status do usuário", err);
            } finally {
                setLoading(false);
            }
        };

        carregarDados();
    }, [router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white pb-20">
                <Loader2 className="w-10 h-10 animate-spin text-petrol-500" />
            </div>
        );
    }

    return (
        <div className="px-5 py-8 space-y-8 animate-fade-in pb-28">
            {/* Header / Saudação */}
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-petrol-950 tracking-tight">Bom dia, {userData.nome}!</h1>
                    <p className="text-earth-clay text-sm font-medium mt-1">Bem-vindo ao {APP_NAME}</p>
                </div>
                <Link href="/pv/perfil" className="h-14 w-14 rounded-full bg-petrol-50 flex items-center justify-center border-2 border-petrol-100 shadow-sm hover:scale-105 transition-transform cursor-pointer overflow-hidden">
                    {userData.foto ? (
                        <img src={`/novo/${userData.foto}`} alt="Perfil" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-petrol-800 font-bold text-xl">{userData.nome.charAt(0)}</span>
                    )}
                </Link>
            </header>

            {/* Painel de Gamificação Saudável */}
            <section className="grid grid-cols-2 gap-4">
                {/* Card de Ofensiva */}
                <div className="bg-gradient-to-br from-petrol-900 to-petrol-800 rounded-[20px] p-5 text-white shadow-md relative overflow-hidden col-span-2 flex items-center justify-between">
                    <Flame className="absolute -right-3 -bottom-3 w-20 h-20 text-white opacity-10" />
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Flame className="w-5 h-5 text-orange-400" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-petrol-200">Constância</span>
                        </div>
                        <div className="text-3xl font-bold">{userData.ofensiva_dias} Dias</div>
                    </div>
                    <div className="text-right">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-petrol-200 mb-1">Total de Acessos</div>
                        <div className="text-xl font-bold">{userData.total_dias_acesso} <span className="text-[10px] text-petrol-300">dias</span></div>
                    </div>
                </div>

                {/* Card de Nível Espiritual (XP) */}
                <div className="bg-white border border-petrol-100 rounded-[20px] p-5 shadow-sm relative overflow-hidden col-span-2 flex items-center justify-between">
                    <Droplet className="absolute -right-3 -bottom-3 w-20 h-20 text-petrol-50" />
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-petrol-50 rounded-2xl">
                            <Droplet className="w-6 h-6 text-petrol-500" />
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-petrol-500 block">Nível Espiritual</span>
                            <div className="text-lg font-bold text-petrol-950 leading-tight">{userData.nivel_espiritual}</div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs font-bold text-earth-clay">{userData.xp_acumulado} Gotas (XP)</div>
                    </div>
                </div>
            </section>

            {/* Leitura do Dia Card */}
            <section className="bg-gradient-to-br from-petrol-800 to-petrol-950 rounded-[32px] p-6 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                <div className="relative z-10">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full">
                            <Book size={14} className="text-petrol-200" />
                            <span className="text-xs font-bold text-petrol-100 uppercase tracking-wider">
                                {userData.plano ? `PLANO: ${userData.plano.nome}` : 'LEITURA LIVRE'}
                            </span>
                        </div>
                        {userData.plano && (
                            <span className="text-xs font-bold text-petrol-200 bg-petrol-950/50 px-3 py-1.5 rounded-full">
                                DIA {userData.plano.dia_atual}
                            </span>
                        )}
                    </div>
                    
                    <h2 className="text-3xl font-black mb-1 tracking-tight">
                        {userData.plano ? (
                            `${userData.plano.livro} ${userData.plano.capitulo}`
                        ) : 'Leitura Pessoal'}
                    </h2>
                    <p className="text-petrol-200 text-sm font-medium mb-6">
                        {userData.plano ? `Sua próxima leitura • Dia ${userData.plano.dia_atual} de ${userData.plano.total_dias}` : 'Comece a ler ou escolha um plano.'}
                    </p>

                    {userData.plano?.ja_lido && (
                        <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 mb-6 flex items-center gap-3">
                            <div className="w-8 h-8 bg-earth-sand/20 rounded-full flex items-center justify-center shrink-0">
                                <CheckCircle size={16} className="text-earth-sand" />
                            </div>
                            <p className="text-[11px] text-petrol-100 font-medium leading-tight">
                                Você já leu este capítulo no histórico geral. Avance para o próximo passo do seu plano.
                            </p>
                        </div>
                    )}

                    {/* Barra de Progresso */}
                    {userData.plano && (
                        <div className="w-full bg-white/10 h-2 rounded-full mb-8 overflow-hidden">
                            <div 
                                className="bg-earth-sand h-full transition-all duration-700 ease-out" 
                                style={{ width: `${Math.min(100, (userData.plano.dia_atual / userData.plano.total_dias) * 100)}%` }}
                            ></div>
                        </div>
                    )}

                    <button 
                        onClick={() => router.push(userData.plano ? `/pv/biblia?livro=${userData.plano.livro}&capitulo=${userData.plano.capitulo}` : '/pv/planos')}
                        className="w-full bg-earth-sand hover:bg-earth-clay text-petrol-950 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95"
                    >
                        {userData.plano ? (userData.plano.ja_lido ? 'Avançar Plano' : 'Continuar Leitura') : 'Escolher um Plano de Leitura'}
                        <ChevronRight size={18} />
                    </button>
                </div>
            </section>

            {/* Versículo Destaque */}
            <section className="bg-petrol-50 rounded-[24px] p-7 relative mt-4">
                <div className="absolute top-4 right-5 text-6xl text-petrol-200/50 font-serif leading-none">"</div>
                <p className="text-petrol-900 font-serif italic text-lg leading-relaxed relative z-10">
                    Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.
                </p>
                <p className="text-xs font-bold text-petrol-600 mt-4 text-right uppercase tracking-wider">Salmos 119:105</p>
            </section>
        </div>
    );
}
