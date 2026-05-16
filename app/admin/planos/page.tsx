'use client';
import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { fetchWithAuth } from '@/lib/api';
import Link from 'next/link';
import { Book, Plus, Loader2 } from 'lucide-react';

export default function PlanosLeituraLista() {
    const [planos, setPlanos] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        carregarPlanos();
    }, []);

    const carregarPlanos = async () => {
        try {
            const res = await fetchWithAuth('/novo/api/pv/admin_planos.php?action=listar');
            const data = await res.json();
            if (data.planos) {
                setPlanos(data.planos);
            }
        } catch (e) {
            console.error('Erro ao listar planos', e);
        } finally {
            setLoading(false);
        }
    };

    const excluirPlano = async (id: number) => {
        if (!confirm('Tem certeza que deseja excluir este plano? Esta ação não pode ser desfeita e removerá o progresso dos usuários.')) return;
        
        try {
            const res = await fetchWithAuth(`/novo/api/pv/admin_planos.php?action=excluir&id=${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                carregarPlanos();
            } else {
                const data = await res.json();
                alert('Erro: ' + data.message);
            }
        } catch (e) {
            alert('Falha ao excluir o plano.');
        }
    };

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Book className="text-petrol-700" />
                        Planos de Leitura PV
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Gerencie os planos de leitura do Palavra Viva.</p>
                </div>
                <Link href="/admin/planos/novo" className="bg-petrol-900 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-petrol-800 transition-colors">
                    <Plus size={18} />
                    Criar Plano
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="animate-spin text-petrol-500 w-8 h-8" />
                    </div>
                ) : planos.length === 0 ? (
                    <div className="text-center py-12">
                        <Book className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-lg font-bold text-gray-600">Nenhum plano criado ainda.</h3>
                        <p className="text-gray-400 text-sm mt-1">Crie o primeiro plano para a igreja acompanhar.</p>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-4 text-sm font-bold text-gray-600">Nome do Plano</th>
                                <th className="p-4 text-sm font-bold text-gray-600">Duração</th>
                                <th className="p-4 text-sm font-bold text-gray-600">Data de Criação</th>
                                <th className="p-4 text-sm font-bold text-gray-600 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {planos.map(plano => (
                                <tr key={plano.id} className="hover:bg-gray-50">
                                    <td className="p-4">
                                        <div className="font-bold text-petrol-900">{plano.nome}</div>
                                        {plano.descricao && <div className="text-xs text-gray-500 mt-1 truncate max-w-xs">{plano.descricao}</div>}
                                    </td>
                                    <td className="p-4">
                                        <span className="bg-petrol-50 text-petrol-700 px-2.5 py-1 rounded-md text-xs font-bold">
                                            {plano.dias_estimados} Dias
                                        </span>
                                        <div className="text-xs text-gray-400 mt-1">
                                            {plano.total_leituras} capítulos mapeados
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-gray-600">
                                        {new Date(plano.criado_em).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="p-4 text-right">
                                        <button className="text-petrol-600 hover:text-petrol-800 text-sm font-bold mr-3" onClick={() => alert('Edição completa será lançada numa próxima fase!')}>Editar</button>
                                        <button className="text-red-500 hover:text-red-700 text-sm font-bold" onClick={() => excluirPlano(plano.id)}>Excluir</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </AdminLayout>
    );
}
