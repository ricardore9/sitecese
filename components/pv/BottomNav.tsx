'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Users, User } from 'lucide-react';

export default function BottomNav() {
    const pathname = usePathname();

    const navItems = [
        { href: '/pv', icon: Home, label: 'Início' },
        { href: '/pv/planos', icon: BookOpen, label: 'Planos' },
        { href: '/pv/biblia', icon: BookOpen, label: 'Bíblia' },
        { href: '/pv/perfil', icon: User, label: 'Perfil' },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-petrol-100 pb-safe shadow-[0_-4px_20px_-15px_rgba(0,0,0,0.1)]">
            <div className="max-w-md mx-auto flex justify-around items-center h-[72px]">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link 
                            key={item.href} 
                            href={item.href}
                            className={`flex flex-col items-center justify-center w-full h-full space-y-1.5 transition-colors ${
                                isActive ? 'text-petrol-900' : 'text-petrol-400 hover:text-petrol-600'
                            }`}
                        >
                            <item.icon size={26} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'fill-petrol-50' : ''} />
                            <span className={`text-[11px] ${isActive ? 'font-bold' : 'font-medium'}`}>{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
