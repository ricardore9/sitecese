import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata = {
    title: 'Sobre Nós - Igreja CESE',
    description: 'Conheça a história e a missão da Comunidade Evangélica Senhor dos Exércitos.',
};

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-background">
            <main className="pt-32 pb-24 px-4">
                <article className="max-w-3xl mx-auto">

                    {/* Header */}
                    <div className="text-center mb-16">
                        <span className="text-earth-clay font-bold tracking-wider text-sm uppercase">Quem Somos</span>
                        <h1 className="text-4xl md:text-5xl font-serif font-bold text-petrol-900 mt-3 mb-6">
                            Comunidade Evangélica <br /> Senhor dos Exércitos
                        </h1>
                        <div className="w-24 h-1 bg-petrol-200 mx-auto rounded-full" />
                    </div>

                    {/* Content */}
                    <div className="prose prose-lg prose-petrol mx-auto text-earth-ground text-justify space-y-8 leading-relaxed">

                        <h2 className="text-2xl font-bold text-petrol-800">Compromisso com a Palavra</h2>
                        <p>
                            A nossa jornada começou em 15 de agosto de 1993, no coração do Bairro Assunção,
                            em São Bernardo do Campo. O que nasceu como um chamado para servir a Deus e à comunidade local,
                            transformou-se, ao longo de mais de três décadas, na Igreja CESE — um lugar de refúgio,
                            restauração e crescimento espiritual.
                        </p>

                        <p>
                            Sob a liderança do nosso Pastor Presidente, <strong>Daniel Rodrigues Bragança</strong>, a CESE
                            consolidou-se sobre um pilar fundamental: o compromisso com a palavra de Deus.
                            Entendemos que a vida cristã é pautada pela fidelidade às Escrituras e pelo desejo de
                            viver os ensinamentos de Cristo em cada detalhe do nosso dia a dia.
                        </p>

                        <p>
                            Nossa missão é ser uma igreja viva, composta por pessoas que buscam a transformação
                            através da verdade bíblica. Aqui, cada membro é parte de uma família que valoriza o
                            ensino doutrinário profundo, a oração fervorosa e o louvor que exalta ao Senhor.
                        </p>

                        <p>
                            Ao longo desses anos, expandimos nossas atividades para alcançar todas as idades,
                            desde estudos bíblicos estruturados até momentos de comunhão, sempre mantendo as
                            portas abertas para quem deseja conhecer mais sobre o Evangelho.
                        </p>

                        <div className="bg-petrol-50 p-8 rounded-2xl border-l-4 border-petrol-500 my-8 not-prose">
                            <p className="text-xl font-serif text-petrol-900 italic">
                                "Seja para ouvir uma pregação fiel, participar da Santa Ceia ou encontrar uma comunidade
                                que prioriza a vontade de Deus, a Igreja CESE tem um lugar reservado para você."
                            </p>
                        </div>

                        <p className="font-bold text-petrol-900 text-center text-xl mt-12">
                            Venha fazer parte da nossa história.
                        </p>

                    </div>
                </article>
            </main>
            <Footer />
        </div>
    );
}
