import BottomNav from '@/components/pv/BottomNav';

export const metadata = {
    title: 'Palavra Viva | Discipulado Digital',
    description: 'Plataforma de discipulado e leitura bíblica da igreja.',
};

export default function PalavraVivaLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-petrol-50/40 pb-24">
            {/* O container simula uma tela de app no desktop e fica 100% no mobile */}
            <main className="max-w-md mx-auto bg-white min-h-screen shadow-sm relative">
                {children}
            </main>
            {/* O Menu Inferior Flutuante */}
            <BottomNav />
        </div>
    );
}
