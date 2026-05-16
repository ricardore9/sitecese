'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';

export function MobileFloatingCTA() {
    const pathname = usePathname();

    // Hide the floating CTA on the admin area and Palavra Viva
    if (pathname?.startsWith('/admin') || pathname?.startsWith('/pv')) {
        return null;
    }

    return (
        <div className="md:hidden fixed bottom-6 right-4 z-40 animate-fade-in">
            <Link 
                href="/visita"
                className="flex items-center justify-center gap-2 bg-earth-clay text-white px-5 py-3 rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all text-sm font-medium"
            >
                <MessageCircle size={20} />
                <span>Planejar Visita</span>
            </Link>
        </div>
    );
}
