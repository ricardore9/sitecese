'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Trash2, Edit, User, Shield } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { fetchWithAuth } from '@/lib/api';

interface UserData {
    id: string;
    nome: string;
    email: string;
    nivel: string;
    foto?: string;
}

export default function AdminUsers() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);

    useEffect(() => {
        // Check if current user is master
        const storedUser = localStorage.getItem('cese_admin_user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            setCurrentUser(user);
            if (user.nivel !== 'master') {
                window.location.href = '/novo/admin'; // Redirect if not master
                return;
            }
        }

        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await fetchWithAuth('/novo/api/admin_users.php');
            const data = await res.json();
            if (Array.isArray(data)) {
                setUsers(data);
            }
        } catch (error) {
            console.error('Erro ao buscar usuários', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        // Removido confirm() para evitar travamentos de JS em produção
        try {
            const res = await fetchWithAuth(`/novo/api/admin_users.php?id=${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                fetchUsers();
            } else {
                const errorData = await res.json();
                alert('Erro ao excluir: ' + (errorData.message || 'Erro desconhecido'));
            }
        } catch (error) {
            console.error('Erro ao excluir', error);
        }
    };

    if (!currentUser || currentUser.nivel !== 'master') return null;

    return (
        <AdminLayout>
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold font-serif text-petrol-900">Gerenciar Usuários</h1>
                    <Link
                        href="/admin/usuarios/novo"
                        className="bg-petrol-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-petrol-800 transition-colors"
                    >
                        <Plus size={20} />
                        Novo Usuário
                    </Link>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 font-medium text-gray-600">Usuário</th>
                                <th className="p-4 font-medium text-gray-600">Email</th>
                                <th className="p-4 font-medium text-gray-600">Nível</th>
                                <th className="p-4 font-medium text-gray-600 w-24">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={4} className="p-8 text-center text-gray-500">Carregando...</td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan={4} className="p-8 text-center text-gray-500">Nenhum usuário encontrado.</td></tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center text-gray-500">
                                                    {user.foto ? (
                                                        <img src={`/novo/${user.foto}`} alt={user.nome} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <User size={20} />
                                                    )}
                                                </div>
                                                <div className="font-medium text-petrol-900">{user.nome}</div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-600">{user.email}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${user.nivel === 'master'
                                                    ? 'bg-purple-100 text-purple-700'
                                                    : user.nivel === 'pastor'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-green-100 text-green-700'
                                                }`}>
                                                {user.nivel === 'master' ? <Shield size={12} /> : <User size={12} />}
                                                {user.nivel.charAt(0).toUpperCase() + user.nivel.slice(1)}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <Link
                                                    href={`/admin/usuarios/editar?id=${user.id}`}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit size={18} />
                                                </Link>
                                                {user.id !== currentUser.id && ( // Prevent self-delete
                                                    <button
                                                        onClick={() => handleDelete(user.id)}
                                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Excluir"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
