'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Video, LogOut, FileText, Calendar, Settings, Users, User, BookOpen, Menu, X } from 'lucide-react';
import AdminGuard from '@/components/admin/AdminGuard';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [user, setUser] = useState<{ nome: string; nivel: string; foto?: string } | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('cese_admin_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

    const handleLogout = (e: React.MouseEvent) => {
        e.preventDefault();
        localStorage.removeItem('cese_admin_token');
        localStorage.removeItem('cese_admin_user');
        localStorage.removeItem('cese_admin_last_activity');
        window.location.replace('/novo/admin/login');
    };

    // Close sidebar when route changes (mobile)
    useEffect(() => {
        setIsSidebarOpen(false);
    }, [pathname]);

    return (
        <AdminGuard>
            <div className="flex h-screen bg-gray-100 overflow-hidden">
                {/* Overlay for mobile sidebar */}
                {isSidebarOpen && (
                    <div 
                        className="fixed inset-0 bg-black/50 z-40 md:hidden"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside className={`
                    fixed md:static inset-y-0 left-0 z-50 
                    w-64 bg-petrol-900 text-white flex flex-col shrink-0
                    transition-transform duration-300 ease-in-out
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                `}>
                    <div className="p-6 flex justify-between items-center">
                        <Link href="/admin">
                            <h1 className="text-2xl font-bold font-serif cursor-pointer">CESE Admin</h1>
                        </Link>
                        <button className="md:hidden text-white" onClick={() => setIsSidebarOpen(false)}>
                            <X size={24} />
                        </button>
                    </div>
                    <nav className="flex-1 overflow-y-auto">
                        <ul className="space-y-1 py-4">
                            {/* Conteúdo: Somente Pastor ou Master */}
                            {(user?.nivel === 'pastor' || user?.nivel === 'master') && (
                                <>
                                    <li>
                                        <Link
                                            href="/admin"
                                            className={`flex items-center gap-3 px-6 py-3 transition-colors ${pathname === '/admin'
                                                ? 'bg-petrol-800 border-l-4 border-earth-clay'
                                                : 'hover:bg-petrol-800 border-l-4 border-transparent'
                                                }`}
                                        >
                                            <LayoutDashboard size={20} />
                                            <span className="font-medium">Dashboard</span>
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/admin/sermoes"
                                            className={`flex items-center gap-3 px-6 py-3 transition-colors ${isActive('/admin/sermoes')
                                                ? 'bg-petrol-800 border-l-4 border-earth-clay'
                                                : 'hover:bg-petrol-800 border-l-4 border-transparent'
                                                }`}
                                        >
                                            <Video size={20} />
                                            <span>Vídeos</span>
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/admin/artigos"
                                            className={`flex items-center gap-3 px-6 py-3 transition-colors ${isActive('/admin/artigos')
                                                ? 'bg-petrol-800 border-l-4 border-earth-clay'
                                                : 'hover:bg-petrol-800 border-l-4 border-transparent'
                                                }`}
                                        >
                                            <FileText size={20} />
                                            <span>Artigos</span>
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/admin/eventos"
                                            className={`flex items-center gap-3 px-6 py-3 transition-colors ${isActive('/admin/eventos')
                                                ? 'bg-petrol-800 border-l-4 border-earth-clay'
                                                : 'hover:bg-petrol-800 border-l-4 border-transparent'
                                                }`}
                                        >
                                            <Calendar size={20} />
                                            <span>Eventos</span>
                                        </Link>
                                    </li>
                                </>
                            )}

                            {/* Master Only: Users & Planos PV */}
                            {user?.nivel === 'master' && (
                                <>
                                    <li>
                                        <Link
                                            href="/admin/usuarios"
                                            className={`flex items-center gap-3 px-6 py-3 transition-colors ${isActive('/admin/usuarios')
                                                ? 'bg-petrol-800 border-l-4 border-earth-clay'
                                                : 'hover:bg-petrol-800 border-l-4 border-transparent'
                                                }`}
                                        >
                                            <Users size={20} />
                                            <span>Usuários</span>
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/admin/planos"
                                            className={`flex items-center gap-3 px-6 py-3 transition-colors ${isActive('/admin/planos')
                                                ? 'bg-petrol-800 border-l-4 border-earth-clay'
                                                : 'hover:bg-petrol-800 border-l-4 border-transparent'
                                                }`}
                                        >
                                            <BookOpen size={20} />
                                            <span>Planos PV</span>
                                        </Link>
                                    </li>
                                </>
                            )}

                            <li className="mt-4 pt-4 border-t border-petrol-800">
                                <Link
                                    href="/pv"
                                    target="_blank"
                                    className="flex items-center gap-3 px-6 py-3 text-earth-clay hover:bg-petrol-800 transition-colors border-l-4 border-transparent"
                                >
                                    <BookOpen size={20} />
                                    <span className="font-bold">Ver Bíblia (App)</span>
                                </Link>
                            </li>

                            <li>
                                <Link
                                    href="/admin/perfil"
                                    className={`flex items-center gap-3 px-6 py-3 transition-colors ${isActive('/admin/perfil')
                                        ? 'bg-petrol-800 border-l-4 border-earth-clay'
                                        : 'hover:bg-petrol-800 border-l-4 border-transparent'
                                        }`}
                                >
                                    <User size={20} />
                                    <span>Meu Perfil</span>
                                </Link>
                            </li>
                        </ul>
                    </nav>
                    <div className="p-6 border-t border-petrol-800">
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 text-sm text-petrol-300 hover:text-white w-full text-left transition-colors"
                        >
                            <LogOut size={18} />
                            Sair
                        </button>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 flex flex-col overflow-hidden w-full">
                    <header className="bg-white shadow-sm px-4 md:px-6 py-4 flex justify-between items-center shrink-0 z-10">
                        <div className="flex items-center gap-4">
                            <button 
                                className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                onClick={() => setIsSidebarOpen(true)}
                            >
                                <Menu size={24} />
                            </button>
                            <h2 className="text-lg md:text-xl font-bold text-gray-800 truncate">
                                {isActive('/admin/usuarios') ? 'Usuários' : 
                                 isActive('/admin/artigos') ? 'Artigos' : 
                                 isActive('/admin/sermoes') ? 'Vídeos' : 
                                 isActive('/admin/planos') ? 'Planos PV' : 
                                 isActive('/admin/perfil') ? 'Meu Perfil' : 
                                 'Painel de Controle'}
                            </h2>
                        </div>
                        <div className="flex items-center gap-2 md:gap-4">
                            <span className="text-sm text-gray-600 hidden sm:inline">Olá, {user?.nome?.split(' ')[0] || 'Admin'}</span>
                            <Link href="/admin/perfil">
                                <div className="w-8 h-8 rounded-full overflow-hidden bg-petrol-900 flex items-center justify-center text-white text-xs border border-gray-200">
                                    {user?.foto ? (
                                        <img src={`/novo/${user.foto}`} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        (user?.nome?.[0] || 'A')
                                    )}
                                </div>
                            </Link>
                        </div>
                    </header>

                    <div className="flex-1 overflow-y-auto bg-gray-100 p-4 md:p-8">
                        {children}
                    </div>
                </main>
            </div>
        </AdminGuard>
    );
}
