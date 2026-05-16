'use client';
import { useState, useEffect } from 'react';
import { Book, CheckCircle, Loader2, ArrowRight, X, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ListaDePlanosPV() {
    const router = useRouter();
    const API_BASE = 'https://igrejacese.com.br/novo/api/pv';

    const [planos, setPlanos] = useState<any[]>([]);
    const [planoAtivo, setPlanoAtivo] = useState<number | null>(null);
    const [diaAtual, setDiaAtual] = useState<number | null>(null);
    const [leituraAtual, setLeituraAtual] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState('');

    // Estado do Modal
    const [modal, setModal] = useState({ 
        show: false, 
        type: 'info', 
        title: '', 
        message: '',
        onConfirm: null as (() => void) | null
    });

    useEffect(() => {
        const tokenGuardado = localStorage.getItem('cese_admin_token');
        if (!tokenGuardado) { router.push('/admin/login?callbackUrl=/pv/planos'); return; }
        setToken(tokenGuardado);
        carregarPlanos(tokenGuardado);
    }, []);

    const carregarPlanos = async (authToken: string) => {
        try {
            const res = await fetch(`${API_BASE}/planos.php?action=listar`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            if (res.status === 401) { 
                router.push('/admin/login?callbackUrl=/pv/planos'); 
                return; 
            }
            const data = await res.json();
            if (data.planos) {
                setPlanos(data.planos);
                setPlanoAtivo(data.plano_ativo ? parseInt(data.plano_ativo) : null);
                setDiaAtual(data.dia_atual ? parseInt(data.dia_atual) : null);
                setLeituraAtual(data.leitura_atual || null);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const entrarNoPlano = async (planoId: number) => {
        setModal({
            show: true,
            type: 'info',
            title: 'Iniciar Plano',
            message: 'Deseja iniciar este plano? Se você já estiver em outro, o progresso dele ficará pausado.',
            onConfirm: () => executarEntrada(planoId)
        });
    };

    const executarEntrada = async (planoId: number) => {
        setModal({ ...modal, show: false }); // Fecha o de confirmação
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/planos.php?action=entrar`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ plano_id: planoId })
            });
            if (res.ok) {
                setModal({
                    show: true,
                    type: 'success',
                    title: 'Inscrito com Sucesso!',
                    message: 'Vamos para o Dashboard começar sua jornada!',
                    onConfirm: () => router.push('/pv')
                });
            } else {
                const data = await res.json();
                setModal({
                    show: true,
                    type: 'error',
                    title: 'Atenção',
                    message: data.message,
                    onConfirm: null
                });
            }
        } catch (e) {
            setModal({
                show: true,
                type: 'error',
                title: 'Erro',
                message: 'Falha ao entrar no plano.',
                onConfirm: null
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white pb-20">
                <Loader2 className="w-10 h-10 animate-spin text-petrol-500" />
            </div>
        );
    }

    return (
        <div className="px-5 py-8 space-y-8 animate-fade-in pb-28">
            <header>
                <h1 className="text-2xl font-bold text-petrol-950 tracking-tight">Planos de Leitura</h1>
                <p className="text-earth-clay text-sm font-medium mt-1">Escolha uma jornada bíblica para seguir</p>
            </header>

            <div className="space-y-4">
                {planos.length === 0 ? (
                    <div className="text-center py-10 bg-gray-50 rounded-2xl">
                        <p className="text-gray-500 font-bold">Nenhum plano disponível no momento.</p>
                    </div>
                ) : (
                    planos.map(plano => (
                        <div key={plano.id} className={`p-5 rounded-[24px] border transition-all ${
                            planoAtivo === plano.id 
                            ? 'bg-petrol-900 border-petrol-900 text-white shadow-lg'
                            : 'bg-white border-petrol-100 shadow-sm'
                        }`}>
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <span className={`text-[10px] font-extrabold uppercase tracking-widest ${planoAtivo === plano.id ? 'text-petrol-300' : 'text-earth-clay'}`}>
                                        {plano.dias_estimados} DIAS • {plano.total_leituras} CAPÍTULOS
                                    </span>
                                    <h3 className={`text-lg font-bold mt-1 leading-tight ${planoAtivo === plano.id ? 'text-white' : 'text-petrol-950'}`}>
                                        {plano.nome}
                                    </h3>
                                </div>
                                <div className={`p-3 rounded-2xl shrink-0 ${planoAtivo === plano.id ? 'bg-petrol-800' : 'bg-petrol-50'}`}>
                                    <Book className={`w-6 h-6 ${planoAtivo === plano.id ? 'text-earth-clay' : 'text-petrol-600'}`} />
                                </div>
                            </div>
                            
                            {plano.descricao && (
                                <p className={`text-sm mb-6 leading-relaxed ${planoAtivo === plano.id ? 'text-petrol-200' : 'text-gray-600'}`}>
                                    {plano.descricao}
                                </p>
                            )}

                            {planoAtivo === plano.id ? (
                                <div className="space-y-4">
                                    <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                                        <div 
                                            className="bg-earth-sand h-full transition-all" 
                                            style={{ width: `${Math.min(100, (diaAtual! / plano.dias_estimados) * 100)}%` }}
                                        ></div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center justify-center gap-2 text-earth-sand font-bold text-xs bg-black/20 px-4 py-3 rounded-xl uppercase tracking-tight">
                                            <CheckCircle size={16} /> Você está no Dia {diaAtual} de {plano.dias_estimados}
                                        </div>
                                        <button 
                                            onClick={() => router.push(`/pv/biblia?livro=${leituraAtual?.livro || 'Provérbios'}&capitulo=${leituraAtual?.capitulo || 1}`)}
                                            className="w-full flex items-center justify-center gap-2 bg-earth-sand text-petrol-950 hover:bg-earth-clay active:scale-95 font-bold py-3.5 rounded-xl transition-all text-sm"
                                        >
                                            Continuar Leitura <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button 
                                    onClick={() => entrarNoPlano(plano.id)}
                                    className="w-full flex items-center justify-center gap-2 bg-petrol-50 text-petrol-800 hover:bg-petrol-100 active:scale-95 font-bold py-3.5 rounded-xl transition-all text-sm"
                                >
                                    Participar do Plano <ArrowRight size={16} />
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Modal Customizado */}
            {modal.show && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-petrol-950/60 backdrop-blur-sm" onClick={() => setModal({ ...modal, show: false })}></div>
                    <div className="relative bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8 duration-500">
                        <div className={`h-2 w-full ${modal.type === 'success' ? 'bg-green-500' : modal.type === 'error' ? 'bg-red-500' : 'bg-petrol-500'}`}></div>
                        <button 
                            onClick={() => setModal({ ...modal, show: false })}
                            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X size={20} className="text-gray-400" />
                        </button>
                        
                        <div className="p-8 text-center">
                            <div className={`w-16 h-16 rounded-3xl mx-auto mb-6 flex items-center justify-center ${
                                modal.type === 'success' ? 'bg-green-50 text-green-600' : 
                                modal.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-petrol-50 text-petrol-600'
                            }`}>
                                {modal.type === 'success' ? <CheckCircle size={32} /> : <AlertCircle size={32} />}
                            </div>
                            
                            <h3 className="text-xl font-bold text-petrol-950 mb-2">{modal.title}</h3>
                            <p className="text-gray-600 text-sm font-medium whitespace-pre-line leading-relaxed mb-8">
                                {modal.message}
                            </p>
                            
                            <div className="flex gap-3">
                                {modal.onConfirm ? (
                                    <>
                                        <button 
                                            onClick={() => setModal({ ...modal, show: false })}
                                            className="flex-1 py-4 bg-gray-50 text-gray-500 rounded-2xl font-bold hover:bg-gray-100 transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                        <button 
                                            onClick={modal.onConfirm}
                                            className="flex-1 py-4 bg-petrol-900 text-white rounded-2xl font-bold hover:bg-petrol-800 transition-colors shadow-lg shadow-petrol-900/20"
                                        >
                                            Confirmar
                                        </button>
                                    </>
                                ) : (
                                    <button 
                                        onClick={() => setModal({ ...modal, show: false })}
                                        className="w-full py-4 bg-petrol-900 text-white rounded-2xl font-bold hover:bg-petrol-800 transition-colors"
                                    >
                                        Entendido
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
