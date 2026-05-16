'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GlobalSearch } from '@/components/ui/GlobalSearch';

export function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const isHome = pathname === '/';
    const isPV = pathname.startsWith('/pv');
    const isAdmin = pathname.startsWith('/admin');

    if (isAdmin) return null;

    if (isPV) {
        return (
            <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-petrol-50 shadow-sm">
                <div className="max-w-md mx-auto px-5 h-14 flex items-center">
                    <Link href="/" className="flex items-center gap-1.5 text-earth-clay hover:text-[#A0462A] font-semibold text-sm transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                        Site da Igreja
                    </Link>
                </div>
            </header>
        );
    }

    // Use transparent background at top ONLY on home page
    // On other pages, use solid background or sticky behavior differently
    const headerClass = isHome && !isScrolled
        ? 'bg-transparent text-white border-transparent'
        : 'bg-white text-petrol-900 shadow-md border-petrol-100';

    const navLinkClass = isHome && !isScrolled
        ? 'text-white/90 hover:text-earth-sand'
        : 'text-petrol-700 hover:text-earth-clay';

    return (
        <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerClass}`}>
            <div className="max-w-7xl mx-auto px-4 h-20 flex justify-between items-center">
                {/* Logo */}
                <Link href="/" className="flex items-center">
                    <img
                        src="/novo/images/logo-cese.png"
                        alt="Igreja CESE"
                        className="h-12 w-auto object-contain"
                    />
                </Link>

                {/* Desktop Nav */}
                <div className="flex items-center gap-4">
                    {/* Search Button */}
                    <button 
                        onClick={() => setIsSearchOpen(true)}
                        className={`p-2 rounded-full transition-colors ${
                            isHome && !isScrolled 
                                ? 'text-white/90 hover:bg-white/10' 
                                : 'text-petrol-700 hover:bg-petrol-50'
                        }`}
                        aria-label="Buscar no site"
                    >
                        <Search size={20} />
                    </button>

                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
                        <Link href="/" className={navLinkClass}>Início</Link>
                        <Link href="/sobre" className={navLinkClass}>Sobre</Link>
                        <Link href="/artigos" className={navLinkClass}>Estudos</Link>
                        <Link href="/agenda" className={navLinkClass}>Agenda</Link>
                        <Link href="/#sermons" className={navLinkClass}>Mensagens</Link>

                        <Link href="/visita">
                            <Button
                                variant={isHome && !isScrolled ? 'secondary' : 'primary'}
                                size="sm"
                            >
                                Planeje sua Visita
                            </Button>
                        </Link>
                    </nav>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="md:hidden p-2 min-h-[48px] min-w-[48px] flex items-center justify-center text-current -mr-2"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                        aria-expanded={isMobileMenuOpen}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="absolute top-20 left-0 right-0 bg-white border-t border-gray-100 shadow-xl p-4 md:hidden flex flex-col gap-4 animate-slide-up">
                    <Link onClick={() => setIsMobileMenuOpen(false)} href="/" className="block w-full text-left px-4 py-4 hover:bg-petrol-50 rounded-lg text-petrol-900">Início</Link>
                    <Link onClick={() => setIsMobileMenuOpen(false)} href="/sobre" className="block w-full text-left px-4 py-4 hover:bg-petrol-50 rounded-lg text-petrol-900">Sobre</Link>
                    <Link onClick={() => setIsMobileMenuOpen(false)} href="/artigos" className="block w-full text-left px-4 py-4 hover:bg-petrol-50 rounded-lg text-petrol-900">Estudos</Link>
                    <Link onClick={() => setIsMobileMenuOpen(false)} href="/agenda" className="block w-full text-left px-4 py-4 hover:bg-petrol-50 rounded-lg text-petrol-900">Agenda</Link>
                    <Link onClick={() => setIsMobileMenuOpen(false)} href="/#sermons" className="block w-full text-left px-4 py-4 hover:bg-petrol-50 rounded-lg text-petrol-900">Mensagens</Link>
                    <div className="pt-2 border-t border-gray-100">
                        <Link href="/visita" onClick={() => setIsMobileMenuOpen(false)}>
                            <Button className="w-full">Planeje sua Visita</Button>
                        </Link>
                    </div>
                </div>
            )}

            <GlobalSearch 
                isOpen={isSearchOpen} 
                onClose={() => setIsSearchOpen(false)} 
            />
        </header>
    );
}
