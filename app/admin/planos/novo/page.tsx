'use client';
import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { fetchWithAuth } from '@/lib/api';
import { Plus, Trash, Save, Book, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

const LIVROS_BIBLIA = [
    { nome: "Gênesis", capitulos: 50 }, { nome: "Êxodo", capitulos: 40 }, { nome: "Levítico", capitulos: 27 },
    { nome: "Números", capitulos: 36 }, { nome: "Deuteronômio", capitulos: 34 }, { nome: "Josué", capitulos: 24 },
    { nome: "Juízes", capitulos: 21 }, { nome: "Rute", capitulos: 4 }, { nome: "1 Samuel", capitulos: 31 },
    { nome: "2 Samuel", capitulos: 24 }, { nome: "1 Reis", capitulos: 22 }, { nome: "2 Reis", capitulos: 25 },
    { nome: "1 Crônicas", capitulos: 29 }, { nome: "2 Crônicas", capitulos: 36 }, { nome: "Esdras", capitulos: 10 },
    { nome: "Neemias", capitulos: 13 }, { nome: "Ester", capitulos: 10 }, { nome: "Jó", capitulos: 42 },
    { nome: "Salmos", capitulos: 150 }, { nome: "Provérbios", capitulos: 31 }, { nome: "Eclesiastes", capitulos: 12 },
    { nome: "Cantares", capitulos: 8 }, { nome: "Isaías", capitulos: 66 }, { nome: "Jeremias", capitulos: 52 },
    { nome: "Lamentações", capitulos: 5 }, { nome: "Ezequiel", capitulos: 48 }, { nome: "Daniel", capitulos: 12 },
    { nome: "Oseias", capitulos: 14 }, { nome: "Joel", capitulos: 3 }, { nome: "Amós", capitulos: 9 },
    { nome: "Obadias", capitulos: 1 }, { nome: "Jonas", capitulos: 4 }, { nome: "Miqueias", capitulos: 7 },
    { nome: "Naum", capitulos: 3 }, { nome: "Habacuque", capitulos: 3 }, { nome: "Sofonias", capitulos: 3 },
    { nome: "Ageu", capitulos: 2 }, { nome: "Zacarias", capitulos: 14 }, { nome: "Malaquias", capitulos: 4 },
    { nome: "Mateus", capitulos: 28 }, { nome: "Marcos", capitulos: 16 }, { nome: "Lucas", capitulos: 24 },
    { nome: "João", capitulos: 21 }, { nome: "Atos", capitulos: 28 }, { nome: "Romanos", capitulos: 16 },
    { nome: "1 Coríntios", capitulos: 16 }, { nome: "2 Coríntios", capitulos: 13 }, { nome: "Gálatas", capitulos: 6 },
    { nome: "Efésios", capitulos: 6 }, { nome: "Filipenses", capitulos: 4 }, { nome: "Colossenses", capitulos: 4 },
    { nome: "1 Tessalonicenses", capitulos: 5 }, { nome: "2 Tessalonicenses", capitulos: 3 }, { nome: "1 Timóteo", capitulos: 6 },
    { nome: "2 Timóteo", capitulos: 4 }, { nome: "Tito", capitulos: 3 }, { nome: "Filemom", capitulos: 1 },
    { nome: "Hebreus", capitulos: 13 }, { nome: "Tiago", capitulos: 5 }, { nome: "1 Pedro", capitulos: 5 },
    { nome: "2 Pedro", capitulos: 3 }, { nome: "1 João", capitulos: 5 }, { nome: "2 João", capitulos: 1 },
    { nome: "3 João", capitulos: 1 }, { nome: "Judas", capitulos: 1 }, { nome: "Apocalipse", capitulos: 22 }
];

export default function CriarPlanoLeitura() {
    const router = useRouter();
    const [nome, setNome] = useState('');
    const [descricao, setDescricao] = useState('');
    const [duracao, setDuracao] = useState(21);
    
    // Configuração do Gerador Automático
    const [genLivroInicio, setGenLivroInicio] = useState('João');
    const [genLivroFim, setGenLivroFim] = useState('João');
    const [genTotalCaps, setGenTotalCaps] = useState(0);
    
    // Inicia vazio
    const [detalhes, setDetalhes] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Calcular total de capítulos quando mudar a seleção
    useEffect(() => {
        const idxInicio = LIVROS_BIBLIA.findIndex(l => l.nome === genLivroInicio);
        const idxFim = LIVROS_BIBLIA.findIndex(l => l.nome === genLivroFim);
        if (idxInicio !== -1 && idxFim !== -1 && idxFim >= idxInicio) {
            let total = 0;
            for (let i = idxInicio; i <= idxFim; i++) total += LIVROS_BIBLIA[i].capitulos;
            setGenTotalCaps(total);
        }
    }, [genLivroInicio, genLivroFim]);

    const gerarCronograma = () => {
        const idxInicio = LIVROS_BIBLIA.findIndex(l => l.nome === genLivroInicio);
        const idxFim = LIVROS_BIBLIA.findIndex(l => l.nome === genLivroFim);
        
        if (idxInicio === -1 || idxFim === -1 || idxInicio > idxFim) {
            alert('Selecione um intervalo de livros válido.');
            return;
        }

        // Coleta todos os capítulos do intervalo
        const todosCapitulos = [];
        for (let i = idxInicio; i <= idxFim; i++) {
            const livro = LIVROS_BIBLIA[i];
            for (let c = 1; c <= livro.capitulos; c++) {
                todosCapitulos.push({ livro: livro.nome, capitulo: c });
            }
        }

        const totalCaps = todosCapitulos.length;
        const capsPorDia = Math.ceil(totalCaps / duracao);
        
        const novosDetalhes = [];
        let capIndex = 0;

        for (let d = 1; d <= duracao; d++) {
            for (let i = 0; i < capsPorDia; i++) {
                if (capIndex < totalCaps) {
                    novosDetalhes.push({ 
                        dia: d, 
                        livro: todosCapitulos[capIndex].livro, 
                        capitulo: todosCapitulos[capIndex].capitulo 
                    });
                    capIndex++;
                }
            }
        }
        setDetalhes(novosDetalhes);
    };

    const adicionarDia = () => {
        const lastDia = detalhes[detalhes.length - 1];
        setDetalhes([...detalhes, { 
            dia: lastDia ? lastDia.dia + 1 : 1, 
            livro: lastDia ? lastDia.livro : 'João', 
            capitulo: lastDia ? lastDia.capitulo + 1 : 1 
        }]);
    };

    const removerDia = (index: number) => {
        const novos = [...detalhes];
        novos.splice(index, 1);
        // Re-ajustar os dias (1, 2, 3...)
        const reajustados = novos.map((item, i) => ({ ...item, dia: i + 1 }));
        setDetalhes(reajustados);
    };

    const atualizarDetalhe = (index: number, campo: string, valor: string | number) => {
        const novos = [...detalhes];
        novos[index] = { ...novos[index], [campo]: valor };
        setDetalhes(novos);
    };

    const salvarPlano = async () => {
        if (!nome || detalhes.length === 0) {
            alert('Preencha o nome e adicione pelo menos um dia no cronograma.');
            return;
        }
        setLoading(true);
        try {
            const res = await fetchWithAuth('/novo/api/pv/admin_planos.php?action=criar', {
                method: 'POST',
                body: JSON.stringify({
                    nome,
                    descricao,
                    duracao_dias: duracao,
                    detalhes
                })
            });
            const data = await res.json();
            if (data.plano_id) {
                alert('Plano criado com sucesso! Ele já pode ser acessado no app.');
                router.push('/admin/planos'); 
            } else {
                alert('Erro: ' + data.message);
            }
        } catch (e) {
            alert('Falha crítica ao salvar o plano. Verifique o console.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-6 max-w-4xl">
                <div className="flex items-center gap-4 mb-8 border-b border-gray-100 pb-5">
                    <div className="bg-petrol-50 p-3 rounded-lg">
                        <Book className="w-8 h-8 text-petrol-700" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Novo Plano de Leitura</h1>
                        <p className="text-gray-500 font-medium">Crie jornadas para a igreja acompanhar no aplicativo Palavra Viva.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Nome do Plano</label>
                        <input 
                            type="text" 
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:border-petrol-500 focus:ring-1 focus:ring-petrol-500 outline-none transition-all" 
                            placeholder="Ex: Evangelho de João em 21 Dias" 
                            value={nome} 
                            onChange={e => setNome(e.target.value)} 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Duração Total (Dias)</label>
                        <input 
                            type="number" 
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:border-petrol-500 focus:ring-1 focus:ring-petrol-500 outline-none" 
                            value={duracao} 
                            onChange={e => setDuracao(parseInt(e.target.value))} 
                        />
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Descrição (Opcional)</label>
                        <textarea 
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 h-24 focus:border-petrol-500 focus:ring-1 focus:ring-petrol-500 outline-none resize-none" 
                            placeholder="Descreva o propósito deste plano para os membros..." 
                            value={descricao} 
                            onChange={e => setDescricao(e.target.value)} 
                        />
                    </div>
                </div>

                {/* Gerador Automático */}
                <div className="bg-petrol-50 p-6 rounded-2xl border border-petrol-100 mb-10">
                    <div className="flex items-center gap-3 mb-4 text-petrol-900">
                        <Save size={20} />
                        <h2 className="font-bold">Gerador Automático (Sugestão)</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">DO LIVRO</label>
                            <select 
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-petrol-500 bg-white"
                                value={genLivroInicio}
                                onChange={e => {
                                    setGenLivroInicio(e.target.value);
                                    // Se o livro final for anterior ao novo inicial, ajusta ele
                                    const idxIni = LIVROS_BIBLIA.findIndex(l => l.nome === e.target.value);
                                    const idxFim = LIVROS_BIBLIA.findIndex(l => l.nome === genLivroFim);
                                    if (idxFim < idxIni) setGenLivroFim(e.target.value);
                                }}
                            >
                                {LIVROS_BIBLIA.map(l => <option key={l.nome} value={l.nome}>{l.nome}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">ATÉ O LIVRO (COMPLETO)</label>
                            <select 
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-petrol-500 bg-white"
                                value={genLivroFim}
                                onChange={e => setGenLivroFim(e.target.value)}
                            >
                                {LIVROS_BIBLIA.map((l, idx) => {
                                    const idxIni = LIVROS_BIBLIA.findIndex(lb => lb.nome === genLivroInicio);
                                    if (idx < idxIni) return null;
                                    return <option key={l.nome} value={l.nome}>{l.nome}</option>;
                                })}
                            </select>
                        </div>
                        <div className="md:col-span-2 flex items-end">
                            <button 
                                onClick={gerarCronograma}
                                className="w-full bg-petrol-800 text-white font-bold py-2.5 rounded-lg hover:bg-petrol-900 transition-colors text-sm"
                            >
                                GERAR CRONOGRAMA AUTOMÁTICO
                            </button>
                        </div>
                    </div>
                    <p className="text-[11px] text-petrol-600 mt-3 italic">
                        * O sistema dividirá todos os <strong>{genTotalCaps} capítulos</strong> dos livros selecionados igualmente pelos {duracao} dias informados acima.
                    </p>
                </div>

                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Cronograma Detalhado</h2>
                            <p className="text-xs text-gray-500">Você pode ajustar cada dia manualmente após gerar.</p>
                        </div>
                        <button onClick={adicionarDia} className="px-4 py-2 bg-petrol-100 text-petrol-800 rounded-lg font-bold text-sm hover:bg-petrol-200 flex items-center gap-2 transition-colors">
                            <Plus size={18} /> Adicionar Dia
                        </button>
                    </div>

                    <div className="space-y-3">
                        {detalhes.map((det, idx) => {
                            const livroInfo = LIVROS_BIBLIA.find(l => l.nome === det.livro);
                            return (
                                <div key={idx} className="flex items-center gap-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm group hover:border-petrol-300 transition-colors">
                                    <div className="bg-petrol-900 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-md">
                                        {det.dia}
                                    </div>
                                    
                                    <div className="flex-1">
                                        <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Livro</label>
                                        <select 
                                            className="w-full border-b-2 border-gray-200 py-1 focus:border-petrol-500 outline-none bg-transparent font-medium text-gray-800"
                                            value={det.livro}
                                            onChange={e => atualizarDetalhe(idx, 'livro', e.target.value)}
                                        >
                                            {LIVROS_BIBLIA.map(l => <option key={l.nome} value={l.nome}>{l.nome}</option>)}
                                        </select>
                                    </div>
                                    
                                    <div className="w-24">
                                        <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Capítulo</label>
                                        <input 
                                            type="number" 
                                            className="w-full border-b-2 border-gray-200 py-1 focus:border-petrol-500 outline-none bg-transparent font-medium text-gray-800 text-center"
                                            value={det.capitulo}
                                            max={livroInfo?.capitulos || 1}
                                            onChange={e => atualizarDetalhe(idx, 'capitulo', parseInt(e.target.value))}
                                        />
                                    </div>
                                    
                                    <button onClick={() => removerDia(idx)} className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors mt-4" title="Remover dia">
                                        <Trash size={20} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-6 flex justify-end">
                    <button 
                        onClick={salvarPlano} 
                        disabled={loading}
                        className="px-8 py-4 bg-earth-clay text-white font-bold rounded-xl flex items-center gap-2 hover:bg-[#A0462A] active:scale-95 transition-all shadow-lg shadow-earth-clay/30 disabled:opacity-50 disabled:active:scale-100"
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} strokeWidth={2.5} />}
                        {loading ? 'SALVANDO...' : 'PUBLICAR PLANO'}
                    </button>
                </div>
            </div>
        </AdminLayout>
    );
}
