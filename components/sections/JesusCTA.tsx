import Link from 'next/link';

export function JesusCTA() {
    return (
        <section className="py-24 px-4 bg-petrol-950 relative overflow-hidden">
            {/* Background Texture/Image (optional) */}
            <div className="absolute inset-0 opacity-20 bg-[url('/novo/images/galeria-1.jpg')] bg-cover bg-center mix-blend-overlay"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-petrol-950 via-petrol-950/80 to-transparent"></div>
            
            <div className="max-w-4xl mx-auto text-center relative z-10">
                <h2 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6 leading-tight">Você quer conhecer e entender melhor quem é Jesus?</h2>
                <p className="text-lg md:text-xl text-petrol-200 mb-10 max-w-2xl mx-auto leading-relaxed">
                    Mais do que uma figura histórica, Jesus é o caminho para a verdadeira paz, esperança e salvação. Descubra o plano perfeito que Deus tem para a sua vida hoje.
                </p>
                <Link href="/jesus" className="inline-block bg-earth-clay hover:bg-earth-sand text-white font-bold py-4 px-10 rounded-full transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-earth-clay/20">
                    O Plano da Salvação
                </Link>
            </div>
        </section>
    );
}
