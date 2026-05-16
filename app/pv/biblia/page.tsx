'use client';
import { useState, useEffect, Suspense } from 'react';
import { CheckCircle, ChevronDown, Loader2, ArrowLeft, ArrowRight, Settings2, X, AlertCircle, ChevronRight } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

function BibliaPVContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const queryLivro = searchParams.get('livro');
    const queryCapitulo = searchParams.get('capitulo');
    
    const API_BASE = 'https://igrejacese.com.br/novo/api/pv';

    const [livros, setLivros] = useState<any[]>([]);
    const [livroSelecionado, setLivroSelecionado] = useState(1); 
    const [nomeLivroSelecionado, setNomeLivroSelecionado] = useState(queryLivro || "Gênesis");
    
    const [totalCapitulos, setTotalCapitulos] = useState(1);
    const [capituloSelecionado, setCapituloSelecionado] = useState(queryCapitulo ? parseInt(queryCapitulo) : 1);
    
    const [versoes, setVersoes] = useState<any[]>([]);
    const [versaoSelecionadaId, setVersaoSelecionadaId] = useState(9); // 9 = NVI default
    const [versaoSelecionadaNome, setVersaoSelecionadaNome] = useState("NVI");
    const [mostrarVersoes, setMostrarVersoes] = useState(false);
    
    const [versiculos, setVersiculos] = useState<any[]>([]);
    const [versiculosSelecionados, setVersiculosSelecionados] = useState<number[]>([]);
    
    const [loading, setLoading] = useState(true);
    const [lido, setLido] = useState(false);
    const [token, setToken] = useState('');

    const [mostrarLivros, setMostrarLivros] = useState(false);
    const [mostrarCapitulos, setMostrarCapitulos] = useState(false);
    const [usuarioNome, setUsuarioNome] = useState('');
    const [podeMarcar, setPodeMarcar] = useState(false);
    const [jaLidoNoCiclo, setJaLidoNoCiclo] = useState(false);

    // Estado do Modal Customizado
    const [modal, setModal] = useState({ 
        show: false, 
        type: 'success', // 'success' ou 'error' ou 'info'
        title: '', 
        message: '',
        xpGanho: 0
    });

    // Detectar scroll para liberar botão de leitura
    useEffect(() => {
        const handleScroll = () => {
            if (lido) return;
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            
            // Se o usuário chegou a 90% da página, libera o botão
            if (scrollTop + windowHeight >= documentHeight - 100) {
                setPodeMarcar(true);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lido]);

    useEffect(() => {
        const tokenGuardado = localStorage.getItem('cese_admin_token');
        if (!tokenGuardado) { router.push('/admin/login?callbackUrl=/pv/biblia'); return; }
        
        // Pre-load from localStorage
        const storedUser = localStorage.getItem('cese_admin_user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            setUsuarioNome(user.nome.split(' ')[0]);
        }

        setToken(tokenGuardado);
        carregarLivros(tokenGuardado);
        carregarStatus(tokenGuardado);
        carregarVersoes(tokenGuardado);
    }, []);

    const carregarVersoes = async (authToken: string) => {
        try {
            const res = await fetch(`${API_BASE}/biblia.php?action=versoes`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const data = await res.json();
            if (data.versoes && data.versoes.length > 0) {
                setVersoes(data.versoes);
                const defaultV = data.versoes.find((v:any) => v.id == 9) || data.versoes[0];
                setVersaoSelecionadaId(defaultV.id);
                setVersaoSelecionadaNome(defaultV.nome.substring(0, 3).toUpperCase());
            }
        } catch (err) {}
    };

    const carregarStatus = async (authToken: string) => {
        try {
            const res = await fetch(`${API_BASE}/leitura_v5.php?action=status&t=${Date.now()}`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const data = await res.json();
            if (data.nome) {
                setUsuarioNome(data.nome.split(' ')[0]);
                
                // Sincroniza localStorage
                const storedUser = localStorage.getItem('cese_admin_user');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    localStorage.setItem('cese_admin_user', JSON.stringify({
                        ...user,
                        nome: data.nome,
                        foto: data.foto,
                        xp_acumulado: data.xp_acumulado,
                        nivel_espiritual: data.nivel_espiritual
                    }));
                }
            }
        } catch (err) {}
    };

    useEffect(() => {
        if (token && livroSelecionado) {
            carregarTotalCapitulos(token, livroSelecionado);
        }
    }, [livroSelecionado, token]);

    useEffect(() => {
        if (token && livroSelecionado && capituloSelecionado && versaoSelecionadaId) {
            carregarVersiculos(token, livroSelecionado, capituloSelecionado, versaoSelecionadaId);
            setLido(false); 
            setPodeMarcar(false);
        }
    }, [livroSelecionado, capituloSelecionado, token, versaoSelecionadaId]);

    const carregarLivros = async (authToken: string) => {
        try {
            const res = await fetch(`${API_BASE}/biblia.php?action=livros`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            if(res.status === 401) { router.push('/admin/login?callbackUrl=/pv/biblia'); return; }
            
            const data = await res.json();
            if (data.livros) { 
                setLivros(data.livros); 
                if (queryLivro) {
                    const livroMatch = data.livros.find((l: any) => l.nome.toLowerCase() === queryLivro.toLowerCase());
                    if (livroMatch) {
                        setLivroSelecionado(livroMatch.id);
                        setNomeLivroSelecionado(livroMatch.nome);
                    }
                }
            }
        } catch (err) { console.error(err); }
    };

    const carregarTotalCapitulos = async (authToken: string, livId: number) => {
        try {
            const res = await fetch(`${API_BASE}/biblia.php?action=capitulos&livro=${livId}`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const data = await res.json();
            if (data.total_capitulos) {
                setTotalCapitulos(parseInt(data.total_capitulos));
                if (capituloSelecionado > parseInt(data.total_capitulos)) {
                    setCapituloSelecionado(1);
                }
            }
        } catch (err) { console.error(err); }
    };

    const [noPlanoAtivo, setNoPlanoAtivo] = useState(false);

    const carregarVersiculos = async (authToken: string, livId: number, cap: number, verId: number) => {
        setLoading(true);
        try {
            // 1. Carrega versículos
            const res = await fetch(`${API_BASE}/biblia.php?action=versiculos&livro=${livId}&capitulo=${cap}&versao=${verId}`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const data = await res.json();
            if (data.versiculos) { setVersiculos(data.versiculos); }
            
            // Limpa seleções ao trocar de capítulo
            setVersiculosSelecionados([]);

            // 2. Verifica status de leitura (Ciclo/Plano)
            // IMPORTANTE: passar nomeLivroSelecionado atualizado
            const resStatus = await fetch(`${API_BASE}/leitura.php?action=verificar&livro=${nomeLivroSelecionado}&capitulo=${cap}`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const statusData = await resStatus.json();
            setJaLidoNoCiclo(statusData.ja_lido);
            setNoPlanoAtivo(statusData.no_plano);

        } catch (err) { console.error(err); } 
        finally {
            setLoading(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const marcarComoLido = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE}/leitura_v5.php?action=marcar`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    livro: nomeLivroSelecionado,
                    capitulo: capituloSelecionado
                })
            });
            const data = await res.json();
            if (res.ok) {
                // Sincroniza localStorage com os dados novos vindos do marcar
                if (data.user_stats) {
                    const storedUser = localStorage.getItem('cese_admin_user');
                    if (storedUser) {
                        const user = JSON.parse(storedUser);
                        localStorage.setItem('cese_admin_user', JSON.stringify({
                            ...user,
                            xp_acumulado: data.user_stats.xp_acumulado,
                            ofensiva_dias: data.user_stats.ofensiva_dias,
                            nivel_espiritual: data.user_stats.nivel_espiritual
                        }));
                    }
                }

                if (data.ja_lido) {
                    setModal({
                        show: true,
                        type: 'info',
                        title: 'Atenção',
                        message: 'Você já marcou este capítulo como lido neste ciclo. Aproveite para meditar mais um pouco ou avance para o próximo capítulo!',
                        xpGanho: 0
                    });
                } else {
                    let xpMsg = "";
                    if (data.xp_ganho > 0) {
                        xpMsg = `Você ganhou +${data.xp_ganho} XP nesta leitura.`;
                        if (data.avancou_plano) xpMsg += ` E você avançou no seu plano de leitura!`;
                    } else {
                        if (data.avancou_plano) {
                            xpMsg = `Você avançou seu plano! (Sem XP duplicado neste ciclo)`;
                        } else {
                            xpMsg = `Leitura registrada com sucesso.`;
                        }
                    }
                    
                    const versMsg = data.versiculos_lidos > 0 
                        ? `\n\n+${data.versiculos_lidos} versículos somados ao total da igreja!`
                        : "";

                    setModal({
                        show: true,
                        type: 'success',
                        title: data.xp_ganho > 0 ? 'Parabéns!' : 'Leitura Concluída',
                        message: `Muito bem ${usuarioNome || 'Guerreiro(a)'}!\n\n${xpMsg}${versMsg}`,
                        xpGanho: data.xp_ganho
                    });
                }
                
                // Recarrega status para atualizar botão
                const tokenGuardado = localStorage.getItem('cese_admin_token');
                if(tokenGuardado) carregarVersiculos(tokenGuardado, livroSelecionado, capituloSelecionado, versaoSelecionadaId);
            } else {
                setModal({
                    show: true,
                    type: 'info',
                    title: 'Atenção',
                    message: data.message || 'Não foi possível marcar como lido agora.', 
                    xpGanho: 0
                });
            }
        } catch (err) {
            console.error(err);
        }
    };

    const irParaProximo = () => {
        if (capituloSelecionado < totalCapitulos) {
            setCapituloSelecionado(prev => prev + 1);
        } else {
            setModal({
                show: true,
                type: 'info',
                title: 'Fim do Livro',
                message: 'Você chegou ao último capítulo deste livro.',
                xpGanho: 0
            });
        }
    };

    const irParaAnterior = () => {
        if (capituloSelecionado > 1) {
            setCapituloSelecionado(prev => prev - 1);
        }
    };

    const fecharModal = () => setModal({ ...modal, show: false });

    const toggleVersiculo = (versiculoNum: number) => {
        setVersiculosSelecionados(prev => 
            prev.includes(versiculoNum)
                ? prev.filter(v => v !== versiculoNum)
                : [...prev, versiculoNum]
        );
    };

    const capitulosArray = Array.from({ length: totalCapitulos }, (_, i) => i + 1);

    return (
        <div className="relative min-h-screen bg-white pb-24 animate-fade-in">
            {/* Header Fixo / Seletores */}
            <header className="sticky top-14 z-40 bg-white/95 backdrop-blur-md border-b border-petrol-100 shadow-sm px-4 py-3">
                <div className="flex gap-2">
                    
                    {/* Botão Livro */}
                    <div className="relative flex-1">
                        <div 
                            onClick={() => { setMostrarLivros(!mostrarLivros); setMostrarCapitulos(false); setMostrarVersoes(false); }}
                            className="bg-petrol-50 rounded-xl px-4 py-2 flex items-center justify-between cursor-pointer border border-petrol-100 active:scale-95 transition-transform"
                        >
                            <div className="flex flex-col">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-petrol-500">Livro</span>
                                <span className="text-sm font-bold text-petrol-950 truncate">{nomeLivroSelecionado}</span>
                            </div>
                            <ChevronDown size={18} className="text-petrol-600" />
                        </div>

                        {mostrarLivros && (
                            <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-xl border border-petrol-100 max-h-80 overflow-y-auto z-50">
                                {livros.map(livro => (
                                    <div 
                                        key={livro.id} 
                                        onClick={() => {
                                            setLivroSelecionado(livro.id);
                                            setNomeLivroSelecionado(livro.nome);
                                            setMostrarLivros(false);
                                        }}
                                        className={`px-4 py-3 border-b border-gray-50 text-sm font-bold cursor-pointer hover:bg-petrol-50 ${livroSelecionado === livro.id ? 'bg-petrol-100 text-petrol-900' : 'text-gray-600'}`}
                                    >
                                        {livro.nome}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    {/* Botão Capítulo */}
                    <div className="relative w-24">
                        <div 
                            onClick={() => { setMostrarCapitulos(!mostrarCapitulos); setMostrarLivros(false); setMostrarVersoes(false); }}
                            className="bg-petrol-50 rounded-xl px-4 py-2 flex items-center justify-between cursor-pointer border border-petrol-100 active:scale-95 transition-transform"
                        >
                            <div className="flex flex-col">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-petrol-500">Cap.</span>
                                <span className="text-sm font-bold text-petrol-950">{capituloSelecionado}</span>
                            </div>
                            <ChevronDown size={18} className="text-petrol-600" />
                        </div>

                        {mostrarCapitulos && (
                            <div className="absolute top-full right-0 w-52 mt-2 bg-white rounded-xl shadow-xl border border-petrol-100 max-h-80 overflow-y-auto z-50 grid grid-cols-4 p-2 gap-1.5">
                                {capitulosArray.map(cap => (
                                    <div 
                                        key={cap} 
                                        onClick={() => {
                                            setCapituloSelecionado(cap);
                                            setMostrarCapitulos(false);
                                        }}
                                        className={`flex items-center justify-center py-2.5 rounded-lg text-sm font-bold cursor-pointer hover:bg-petrol-100 ${capituloSelecionado === cap ? 'bg-petrol-900 text-white' : 'text-gray-700 bg-gray-50'}`}
                                    >
                                        {cap}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Botão Versão da Bíblia */}
                    <div className="relative w-20">
                        <div 
                            onClick={() => { setMostrarVersoes(!mostrarVersoes); setMostrarLivros(false); setMostrarCapitulos(false); }}
                            className="bg-petrol-50 rounded-xl px-3 py-2 flex items-center justify-between cursor-pointer border border-petrol-100 active:scale-95 transition-transform"
                        >
                            <div className="flex flex-col">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-petrol-500">Ver.</span>
                                <span className="text-sm font-bold text-petrol-950 truncate">{versaoSelecionadaNome}</span>
                            </div>
                        </div>

                        {mostrarVersoes && (
                            <div className="absolute top-full right-0 w-48 mt-2 bg-white rounded-xl shadow-xl border border-petrol-100 max-h-80 overflow-y-auto z-50">
                                {versoes.map(v => (
                                    <div 
                                        key={v.id} 
                                        onClick={() => { 
                                            setVersaoSelecionadaId(v.id);
                                            setVersaoSelecionadaNome(v.nome.substring(0, 3).toUpperCase());
                                            setMostrarVersoes(false); 
                                        }}
                                        className={`px-4 py-3 border-b border-gray-50 text-sm font-bold cursor-pointer hover:bg-petrol-50 ${versaoSelecionadaId === v.id ? 'bg-petrol-100 text-petrol-900' : 'text-gray-600'}`}
                                    >
                                        {v.nome}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                </div>
            </header>

            {(mostrarLivros || mostrarCapitulos || mostrarVersoes) && (
                <div className="fixed inset-0 bg-petrol-950/20 z-30" onClick={() => { setMostrarLivros(false); setMostrarCapitulos(false); setMostrarVersoes(false); }}></div>
            )}

            {/* Modal de Conquista Gamificado */}
            {modal.show && (
                <div className="fixed inset-0 bg-petrol-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={fecharModal}>
                    <div 
                        className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Topo Colorido / Header do Modal */}
                        <div className={`h-32 w-full flex items-center justify-center relative ${modal.type === 'success' ? 'bg-gradient-to-br from-petrol-600 to-petrol-900' : 'bg-gradient-to-br from-earth-clay to-earth-soil'}`}>
                            {/* Brilhos decorativos */}
                            <div className="absolute top-4 left-10 w-2 h-2 bg-white/20 rounded-full animate-ping"></div>
                            <div className="absolute bottom-6 right-12 w-3 h-3 bg-white/10 rounded-full animate-pulse"></div>
                            
                            <div className="bg-white/20 backdrop-blur-md p-4 rounded-full border border-white/30 shadow-inner">
                                {modal.type === 'success' ? (
                                    <CheckCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
                                ) : (
                                    <AlertCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
                                )}
                            </div>
                        </div>

                        <div className="px-8 pt-8 pb-10 flex flex-col items-center text-center">
                            <h3 className="text-2xl font-black text-petrol-950 mb-3 tracking-tight">{modal.title}</h3>
                            
                            <div className="space-y-4 mb-8">
                                <p className="text-gray-600 text-base font-semibold leading-relaxed">
                                    {modal.message ? modal.message.split('\n\n')[0] : ''}
                                </p>
                                
                                {modal.message && modal.message.includes('\n\n') && (
                                    <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 mt-2">
                                        <p className="text-orange-700 text-sm font-bold whitespace-pre-line">
                                            {modal.message.split('\n\n')[1]}
                                        </p>
                                    </div>
                                )}
                                
                                {modal.type === 'success' && modal.xpGanho > 0 && (
                                    <div className="flex flex-col gap-2 items-center bg-petrol-50/50 p-4 rounded-2xl border border-petrol-100 mt-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 bg-petrol-100 rounded-full flex items-center justify-center">
                                                <div className="w-3 h-3 bg-petrol-600 rounded-full"></div>
                                            </div>
                                            <span className="text-petrol-900 font-bold text-lg">+{modal.xpGanho} Gotas de XP</span>
                                        </div>
                                        <p className="text-[10px] font-extrabold text-petrol-500 uppercase tracking-widest">Conquista de Hoje</p>
                                    </div>
                                )}
                            </div>
                            
                            <button 
                                onClick={fecharModal}
                                className="w-full py-4 bg-gradient-to-r from-petrol-950 to-petrol-800 text-white rounded-2xl font-black text-sm tracking-widest uppercase shadow-lg shadow-petrol-200 active:scale-95 transition-all"
                            >
                                Continuar Jornada
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Área de Leitura */}
            <main className="px-6 py-10 relative z-20">
                <h1 className="text-4xl font-serif font-bold text-petrol-950 mb-10 text-center border-b border-petrol-50 pb-6">
                    {nomeLivroSelecionado} {capituloSelecionado}
                </h1>
                
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-petrol-500">
                        <Loader2 className="w-10 h-10 animate-spin mb-4" />
                        <p className="font-bold text-sm tracking-wide animate-pulse uppercase">Carregando a Palavra...</p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {versiculos.map((v) => {
                            // Substitui as marcações <J> por span vermelho
                            const textoFormatado = v.texto
                                .replace(/<J>/g, '<span class="text-red-600 font-medium">')
                                .replace(/<\/J>/g, '</span>');

                            const isSelected = versiculosSelecionados.includes(v.versiculo);

                            return (
                                <p 
                                    key={v.versiculo} 
                                    onClick={() => toggleVersiculo(v.versiculo)}
                                    className={`text-[19px] leading-relaxed font-serif tracking-tight cursor-pointer p-1.5 -mx-1.5 rounded-lg transition-all duration-200 ${
                                        isSelected 
                                        ? 'bg-petrol-100/50 text-petrol-950 underline decoration-petrol-200 decoration-2 underline-offset-4' 
                                        : 'text-gray-800 hover:bg-petrol-50/50'
                                    }`}
                                >
                                    <sup className="text-xs font-bold text-earth-clay mr-2 top-[-0.3em] relative">{v.versiculo}</sup>
                                    <span dangerouslySetInnerHTML={{ __html: textoFormatado }} />
                                </p>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Rodapé Dinâmico: Botão de Marcar e Navegação */}
            {!loading && versiculos.length > 0 && (
                <div className="px-6 pb-12 pt-8 border-t border-petrol-50 space-y-6">
                    
                    {jaLidoNoCiclo && !noPlanoAtivo ? (
                        <div className="bg-petrol-50 p-6 rounded-3xl border border-petrol-100 text-center">
                            <CheckCircle className="w-10 h-10 text-petrol-500 mx-auto mb-3" />
                            <h3 className="text-petrol-900 font-bold">Capítulo Concluído</h3>
                            <p className="text-xs text-petrol-600 mt-1">Você já leu este capítulo neste ciclo de leitura bíblica.</p>
                        </div>
                    ) : (
                        <button 
                            onClick={marcarComoLido}
                            disabled={!podeMarcar}
                            className={`w-full py-5 rounded-[2rem] font-bold text-lg flex items-center justify-center gap-3 shadow-lg transition-all active:scale-95 ${
                                !podeMarcar
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                                : noPlanoAtivo 
                                ? 'bg-blue-600 text-white shadow-blue-200' 
                                : 'bg-blue-600 text-white shadow-blue-200'
                            }`}
                        >
                            {!podeMarcar ? (
                                'ROLE PARA LIBERAR A LEITURA'
                            ) : noPlanoAtivo ? (
                                <>
                                    <ChevronRight className="w-6 h-6" />
                                    Concluir Passo do Plano
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-6 h-6" />
                                    Marcar como Lido
                                </>
                            )}
                        </button>
                    )}

                    {jaLidoNoCiclo && noPlanoAtivo && podeMarcar && (
                        <p className="text-[10px] text-center text-earth-clay font-bold animate-pulse px-4">
                            Atenção: Este capítulo já foi lido no seu histórico geral. <br/>
                            Você avançará seu plano, mas não haverá novo ganho de XP.
                        </p>
                    )}

                    <div className="flex items-center justify-between gap-4">
                        <button 
                            onClick={irParaAnterior}
                            disabled={capituloSelecionado === 1}
                            className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all border ${
                                capituloSelecionado === 1 
                                ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' 
                                : 'bg-white text-petrol-700 border-petrol-100 hover:bg-petrol-50 active:scale-95'
                            }`}
                        >
                            <ArrowLeft size={18} />
                            Anterior
                        </button>
                        
                        <button 
                            onClick={irParaProximo}
                            disabled={capituloSelecionado === totalCapitulos}
                            className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all border ${
                                capituloSelecionado === totalCapitulos 
                                ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' 
                                : 'bg-white text-petrol-700 border-petrol-100 hover:bg-petrol-50 active:scale-95'
                            }`}
                        >
                            Próximo
                            <ArrowRight size={18} />
                        </button>
                    </div>

                </div>
            )}
        </div>
    );
}

export default function BibliaPV() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-petrol-500" /></div>}>
            <BibliaPVContent />
        </Suspense>
    );
}
