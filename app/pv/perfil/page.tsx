'use client';
import { useState, useEffect } from 'react';
import { Award, Lock, BookOpen, Map, Sparkles, Star, Loader2, RotateCcw, X, Hash, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PerfilPV() {
    const router = useRouter();
    const API_BASE = 'https://igrejacese.com.br/novo/api/pv';

    const [loading, setLoading] = useState(true);
    const [resetando, setResetando] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    const [userData, setUserData] = useState({
        nome: "",
        nivel_espiritual: "Semente",
        xp_acumulado: 0,
        total_versiculos: 0,
        foto: null,
        livros_concluidos: [] as string[]
    });

    const carregarDados = async () => {
        const tokenGuardado = localStorage.getItem('cese_admin_token');
        if (!tokenGuardado) { router.push('/admin/login?callbackUrl=/pv/perfil'); return; }

        try {
            const res = await fetch(`${API_BASE}/leitura_v5.php?action=status&t=${Date.now()}`, {
                headers: { 'Authorization': `Bearer ${tokenGuardado}` }
            });
            if (res.status === 401) { router.push('/admin/login?callbackUrl=/pv/perfil'); return; }
            const data = await res.json();
            if (data && data.nome) {
                const freshXP = parseInt(data.xp_acumulado) || 0;
                const freshVersiculos = parseInt(data.total_versiculos) || 0;
                const freshNivel = data.nivel_espiritual || "Semente";

                setUserData({
                    nome: data.nome,
                    nivel_espiritual: freshNivel,
                    xp_acumulado: freshXP,
                    total_versiculos: freshVersiculos,
                    foto: data.foto || null,
                    livros_concluidos: data.livros_concluidos || []
                });

                // Sincroniza localStorage de forma agressiva para o resto do app ver os dados novos
                const storedUser = localStorage.getItem('cese_admin_user');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    localStorage.setItem('cese_admin_user', JSON.stringify({
                        ...user,
                        nome: data.nome,
                        foto: data.foto || user.foto,
                        xp_acumulado: freshXP,
                        nivel_espiritual: freshNivel,
                        total_versiculos: freshVersiculos
                    }));
                }
            }
        } catch (err) { } finally { setLoading(false); }
    };

    useEffect(() => {
        carregarDados();
    }, [router]);

    const logout = () => {
        localStorage.removeItem('cese_admin_token');
        localStorage.removeItem('cese_admin_user');
        router.push('/admin/login');
    };

    const resetarJornada = async () => {
        setResetando(true);
        const tokenGuardado = localStorage.getItem('cese_admin_token');
        try {
            const res = await fetch(`${API_BASE}/leitura_v5.php?action=resetar`, {
                headers: { 'Authorization': `Bearer ${tokenGuardado}` }
            });
            if (res.ok) {
                setShowResetModal(false);
                carregarDados();
            }
        } catch (err) { } finally { setResetando(false); }
    };

    const selosEspeciais = [
        { id: 's1', nome: "Primeiro Passo", desc: "Completou a primeira leitura no app.", icon: Star, color: "text-yellow-500", bg: "bg-yellow-50", isUnlocked: userData.xp_acumulado > 0 },
        { id: 's2', nome: "Voz dos Salmos", desc: "Leu todos os 150 Salmos.", icon: Sparkles, color: "text-petrol-500", bg: "bg-petrol-50", isUnlocked: userData.livros_concluidos.includes("Salmos") },
        { id: 's3', nome: "Discípulo do NT", desc: "Leu todo o Novo Testamento.", icon: BookOpen, color: "text-blue-500", bg: "bg-blue-50", isUnlocked: false }, // Lógica futura
        { id: 's4', nome: "Peregrino do VT", desc: "Percorreu todo o Velho Testamento.", icon: Map, color: "text-earth-clay", bg: "bg-earth-sand/40", isUnlocked: false },
        { id: 's5', nome: "Jornada Completa", desc: "Leu a Bíblia inteira de Gênesis a Apocalipse.", icon: Award, color: "text-purple-500", bg: "bg-purple-50", isUnlocked: userData.livros_concluidos.length === 66 },
    ];

    const todosLivros = [
        "Gênesis", "Êxodo", "Levítico", "Números", "Deuteronômio", "Josué", "Juízes", "Rute", "1 Samuel", "2 Samuel", "1 Reis", "2 Reis", "1 Crônicas", "2 Crônicas", "Esdras", "Neemias", "Ester", "Jó", "Salmos", "Provérbios", "Eclesiastes", "Cantares", "Isaías", "Jeremias", "Lamentações", "Ezequiel", "Daniel", "Oseias", "Joel", "Amós", "Obadias", "Jonas", "Miqueias", "Naum", "Habacuque", "Sofonias", "Ageu", "Zacarias", "Malaquias",
        "Mateus", "Marcos", "Lucas", "João", "Atos", "Romanos", "1 Coríntios", "2 Coríntios", "Gálatas", "Efésios", "Filipenses", "Colossenses", "1 Tessalonicenses", "2 Tessalonicenses", "1 Timóteo", "2 Timóteo", "Tito", "Filemom", "Hebreus", "Tiago", "1 Pedro", "2 Pedro", "1 João", "2 João", "3 João", "Judas", "Apocalipse"
    ];

    const selosLivros = todosLivros.map((livro, idx) => ({
        id: `l${idx}`,
        nome: livro,
        desc: `Concluiu a leitura de ${livro}.`,
        icon: Hash,
        color: "text-petrol-600",
        bg: "bg-petrol-50",
        isUnlocked: userData.livros_concluidos.includes(livro)
    }));

    const selos = [...selosEspeciais, ...selosLivros];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white pb-20">
                <Loader2 className="w-10 h-10 animate-spin text-petrol-500" />
            </div>
        );
    }

    return (
        <div className="px-5 py-8 space-y-8 animate-fade-in pb-28">
            {/* Cabeçalho do Perfil */}
            <header className="text-center">
                <div className="h-28 w-28 mx-auto rounded-[2rem] bg-petrol-50 flex items-center justify-center border-[6px] border-white shadow-md relative overflow-hidden">
                    {userData.foto ? (
                        <img src={`/novo/${userData.foto}`} alt="Foto de Perfil" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-petrol-800 font-bold text-5xl">{userData.nome.charAt(0)}</span>
                    )}
                    <div className="absolute -bottom-3 bg-petrol-900 text-white text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm border-2 border-white">
                        Nível {userData.nivel_espiritual}
                    </div>
                </div>
                <h1 className="text-2xl font-bold text-petrol-950 mt-5">{userData.nome}</h1>
                <div className="flex items-center justify-center gap-3 mt-2">
                    <span className="text-xs font-bold text-earth-clay bg-earth-sand/20 px-3 py-1 rounded-full">{userData.xp_acumulado} Gotas de XP</span>
                    <span className="text-xs font-bold text-petrol-600 bg-petrol-50 px-3 py-1 rounded-full">{userData.total_versiculos} Versículos Lidos</span>
                </div>
            </header>

            {/* Mural de Selos */}
            <section className="bg-white border border-petrol-50 rounded-3xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-petrol-900 flex items-center gap-2">
                        <Award className="w-5 h-5 text-earth-clay" />
                        Mural de Selos
                    </h2>
                    <span className="text-xs font-bold text-petrol-600 bg-petrol-50 px-3 py-1 rounded-xl">
                        {selos.filter(s => s.isUnlocked).length} de {selos.length}
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    {selos.map(selo => (
                        <div
                            key={selo.id}
                            className={`p-4 rounded-2xl flex flex-col items-center text-center transition-all duration-300 ${selo.isUnlocked
                                    ? `border-transparent shadow-sm ${selo.bg}`
                                    : 'border-2 border-dashed border-gray-100 bg-gray-50/50 opacity-60 grayscale hover:grayscale-0 hover:opacity-100'
                                }`}
                        >
                            <div className={`p-3 rounded-full mb-3 relative ${selo.isUnlocked ? 'bg-white shadow-sm' : 'bg-gray-200'}`}>
                                <selo.icon className={`w-8 h-8 ${selo.isUnlocked ? selo.color : 'text-gray-400'}`} />
                                {!selo.isUnlocked && (
                                    <div className="absolute -bottom-1 -right-1 bg-gray-500 rounded-full p-1 border-2 border-gray-50">
                                        <Lock className="w-3 h-3 text-white" strokeWidth={3} />
                                    </div>
                                )}
                            </div>
                            <h3 className={`text-xs font-extrabold uppercase tracking-wide ${selo.isUnlocked ? 'text-petrol-950' : 'text-gray-500'}`}>
                                {selo.nome}
                            </h3>
                            <p className="text-[10px] font-medium text-gray-500 mt-1.5 leading-tight">{selo.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Botão de Logout e Reset */}
            <div className="pt-4 space-y-4">
                <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-petrol-50 text-petrol-700 font-bold rounded-2xl hover:bg-petrol-100 transition-colors text-sm shadow-sm"
                >
                    <LogOut size={16} />
                    Sair da Conta
                </button>

                <button
                    onClick={() => setShowResetModal(true)}
                    className="w-full flex items-center justify-center gap-2 py-4 border-2 border-red-50 text-red-400 font-bold rounded-2xl hover:bg-red-50 transition-colors text-sm"
                >
                    <RotateCcw size={16} />
                    Zerar Minha Jornada
                </button>
                <p className="text-[10px] text-gray-400 text-center mt-1 leading-relaxed">
                    Atenção: Ao zerar sua jornada, seu XP e histórico de leitura serão limpos. <br />Esta ação não pode ser desfeita.
                </p>
            </div>

            {/* Modal de Confirmação de Reset */}
            {showResetModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-petrol-950/60 backdrop-blur-sm" onClick={() => setShowResetModal(false)}></div>
                    <div className="relative bg-white w-full max-w-sm rounded-[32px] p-8 shadow-2xl animate-in slide-in-from-bottom-8 duration-500">
                        <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mb-6 mx-auto text-red-600">
                            <RotateCcw size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-petrol-950 text-center mb-2">Tem certeza absoluta?</h3>
                        <p className="text-sm text-gray-500 text-center mb-8 leading-relaxed">
                            Todo o seu XP, medalhas conquistadas e histórico de leitura serão apagados para sempre.
                        </p>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={resetarJornada}
                                disabled={resetando}
                                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                            >
                                {resetando ? <Loader2 className="animate-spin" size={20} /> : 'Sim, Resetar Tudo'}
                            </button>
                            <button
                                onClick={() => setShowResetModal(false)}
                                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-4 rounded-2xl transition-all"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
