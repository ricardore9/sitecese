import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MapPin, Car, Heart } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Planeje sua Visita - Igreja CESE',
    description: 'Saiba tudo o que precisa para sua primeira visita à Igreja CESE.',
};

export default function VisitPage() {
    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <main className="pt-32 pb-24 px-4 bg-background">
                <article className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-16">
                        <span className="text-earth-clay font-bold tracking-wider text-sm uppercase">Seja Bem-vindo</span>
                        <h1 className="text-4xl md:text-5xl font-serif font-bold text-petrol-900 mt-3 mb-6">
                            Planeje sua Visita
                        </h1>
                        <div className="w-24 h-1 bg-petrol-200 mx-auto rounded-full" />
                    </div>

                    {/* Intro */}
                    <div className="prose prose-lg prose-petrol mx-auto text-earth-ground text-center mb-16 max-w-3xl">
                        <p className="text-xl leading-relaxed">
                            É uma alegria ter você aqui. Queremos que sua experiência na CESE seja marcante e acolhedora.
                            Preparamos tudo com muito carinho e excelência para receber você e sua família da melhor maneira possível.
                        </p>
                    </div>

                    {/* Cards Grid */}
                    <div className="grid md:grid-cols-3 gap-8 mb-16">
                        {/* Estacionamento */}
                        <div className="bg-white p-8 rounded-2xl border border-petrol-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-center group">
                            <div className="bg-petrol-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-petrol-600 group-hover:bg-petrol-100 group-hover:scale-110 transition-all">
                                <Car size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-petrol-900 mb-3">Estacionamento Gratuito</h3>
                            <p className="text-earth-ground text-sm leading-relaxed">
                                Não se preocupe com vagas. Dispomos de amplo estacionamento próprio e gratuito no local para sua total comodidade e segurança.
                            </p>
                        </div>

                        {/* Localização */}
                        <div className="bg-white p-8 rounded-2xl border border-petrol-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-center group">
                            <div className="bg-petrol-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-petrol-600 group-hover:bg-petrol-100 group-hover:scale-110 transition-all">
                                <MapPin size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-petrol-900 mb-3">Bem Localizado</h3>
                            <p className="text-earth-ground text-sm leading-relaxed">
                                Estamos em uma localização privilegiada e de fácil acesso, próximos à COOP e à Rodoviária do Grande Alvarenga.
                            </p>
                        </div>

                        {/* Kids */}
                        <div className="bg-white p-8 rounded-2xl border border-petrol-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-center group">
                            <div className="bg-petrol-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-petrol-600 group-hover:bg-petrol-100 group-hover:scale-110 transition-all">
                                <Heart size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-petrol-900 mb-3">CESE Kids</h3>
                            <p className="text-earth-ground text-sm leading-relaxed">
                                Traga seus filhos! Temos a CESE Kids, uma sala com ambiente acolhedor e didático, preparada especialmente para eles. 
                                <br/><span className="italic opacity-80 mt-1 block">*Apenas nos domingos de Santa Ceia (manhã) não temos atividades no CESE Kids.</span>
                            </p>
                        </div>
                    </div>

                    {/* Map */}
                    <div className="bg-white rounded-2xl overflow-hidden shadow-lg h-[400px] border border-petrol-100 relative group">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3653.666133464244!2d-46.57762692388913!3d-23.68784867871211!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce43716d926317%3A0x62913c38d58c67c5!2sAv.%20Pres.%20Jo%C3%A3o%20Caf%C3%A9%20Filho%2C%202209%20-%20Dos%20Casas%2C%20S%C3%A3o%20Bernardo%20do%20Campo%20-%20SP%2C%2009812-000!5e0!3m2!1spt-BR!2sbr!4v1707937000000!5m2!1spt-BR!2sbr"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="grayscale group-hover:grayscale-0 transition-all duration-700"
                        />
                    </div>
                    <div className="text-center mt-6 text-petrol-600 bg-petrol-50 inline-block px-6 py-2 rounded-full mx-auto border border-petrol-100">
                        <p className="font-medium flex items-center gap-2 justify-center">
                            <MapPin size={16} />
                            Av. Presidente João Café Filho, 2209 - Bairro Assunção, SBC/SP
                        </p>
                    </div>

                </article>
            </main>
            <Footer />
        </div>
    );
}
