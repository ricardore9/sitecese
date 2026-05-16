import { MapPin, Clock, Heart, HelpCircle, Users, Shield } from 'lucide-react';
import { PhotoCarousel } from '@/components/ui/PhotoCarousel';

export function VisitorHub() {
    // Placeholder images - USER MUST REPLACE THESE PATHS
    const carouselImages = [
        '/novo/images/galeria-5.jpg',
        '/novo/images/galeria-2.jpg',
        '/novo/images/galeria-8.jpg',
        '/novo/images/galeria-1.jpg',
        '/novo/images/galeria-6.jpg',
        '/novo/images/galeria-4.jpg',
        '/novo/images/galeria-7.jpg',
        '/novo/images/galeria-3.jpg'
    ];

    return (
        <section className="py-24 px-4 bg-background" id="visitor-hub">
            <div className="max-w-7xl mx-auto">
                <div className="mb-12 text-center">
                    <h2 className="text-3xl font-serif font-bold text-petrol-900 mb-4">Novo por aqui?</h2>
                    <p className="text-earth-ground max-w-2xl mx-auto">
                        Queremos que você se sinta em casa. Aqui está tudo o que você precisa saber para sua primeira visita.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(200px,auto)]">
                    
                    {/* Mulher Total */}
                    <div className="md:col-span-1 bg-red-50 p-8 rounded-2xl border border-red-100 hover:bg-red-100 transition-colors group cursor-default">
                        <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center text-red-600 mb-4 group-hover:scale-110 transition-transform">
                            <Heart size={20} />
                        </div>
                        <h3 className="text-xl font-bold text-petrol-900 mb-2">Mulher Total</h3>
                        <p className="text-earth-ground text-sm">
                            Encontros especiais dedicados ao crescimento espiritual e comunhão entre as mulheres.
                        </p>
                    </div>

                    {/* CESE Kids */}
                    <div className="md:col-span-1 bg-earth-sand/20 p-8 rounded-2xl border border-earth-sand/30 hover:bg-earth-sand/30 transition-colors group cursor-default">
                        <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center text-earth-clay mb-4 group-hover:scale-110 transition-transform">
                            <Heart size={20} />
                        </div>
                        <h3 className="text-xl font-bold text-petrol-900 mb-2">CESE Kids</h3>
                        <p className="text-earth-ground text-sm">
                            Um ambiente seguro e divertido para seus filhos aprenderem sobre Jesus enquanto você participa do culto.
                        </p>
                    </div>

                    {/* Jovens To Join */}
                    <div className="md:col-span-1 bg-blue-50 p-8 rounded-2xl border border-blue-100 hover:bg-blue-100 transition-colors group cursor-default">
                        <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                            <Users size={20} />
                        </div>
                        <h3 className="text-xl font-bold text-petrol-900 mb-2">Jovens To Join</h3>
                        <p className="text-earth-ground text-sm">
                            Reuniões de crescimento e comunhão para jovens que amam a Deus.
                        </p>
                    </div>

                    {/* Encontro de Casais */}
                    <div className="md:col-span-1 bg-rose-50 p-8 rounded-2xl border border-rose-100 hover:bg-rose-100 transition-colors group cursor-default">
                        <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center text-rose-600 mb-4 group-hover:scale-110 transition-transform">
                            <Users size={20} />
                        </div>
                        <h3 className="text-xl font-bold text-petrol-900 mb-2">Encontro de Casais</h3>
                        <p className="text-earth-ground text-sm">
                            Investindo tempo e amor em relacionamentos maduros e firmados na palavra de Deus.
                        </p>
                    </div>

                    {/* Homens */}
                    <div className="md:col-span-1 bg-stone-100 p-8 rounded-2xl border border-stone-200 hover:bg-stone-200 transition-colors group cursor-default">
                        <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center text-stone-700 mb-4 group-hover:scale-110 transition-transform">
                            <Shield size={20} />
                        </div>
                        <h3 className="text-xl font-bold text-petrol-900 mb-2">Homens</h3>
                        <p className="text-earth-ground text-sm">
                            Reuniões de crescimento e compartilhamento da palavra para alicerçar cada vez mais nossa fé.
                        </p>
                    </div>

                    {/* O Que Esperar */}
                    <div className="md:col-span-1 bg-petrol-900 text-white p-8 rounded-2xl relative overflow-hidden group flex flex-col justify-between">
                        <div className="relative z-10">
                            <div className="bg-petrol-800 w-10 h-10 rounded-full flex items-center justify-center text-secondary mb-4 group-hover:scale-110 transition-transform">
                                <HelpCircle size={20} />
                            </div>
                            <h3 className="text-xl font-bold mb-2 font-serif">O Que Esperar?</h3>
                            <p className="text-gray-300 text-sm">
                                Uma igreja acolhedora que ama a Cristo e busca de todo o coração seguir sua palavra.
                            </p>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-petrol-800 rounded-full opacity-50 group-hover:scale-110 transition-transform duration-700" />
                    </div>

                    {/* Horários */}
                    <div className="md:col-span-1 bg-petrol-50 p-8 rounded-2xl border border-petrol-100 hover:shadow-lg transition-shadow flex flex-col justify-between group">
                        <div>
                            <div className="bg-petrol-100 w-12 h-12 rounded-full flex items-center justify-center text-petrol-700 mb-6 group-hover:scale-110 transition-transform">
                                <Clock size={24} />
                            </div>
                            <h3 className="text-2xl font-bold text-petrol-900 mb-4">Agenda Semanal</h3>
                            <ul className="space-y-4 text-petrol-800 text-sm">
                                <li className="flex justify-between border-b border-petrol-200 pb-2">
                                    <span className="font-medium">Terça-feira</span>
                                    <span>14:00 (Oração)</span>
                                </li>
                                <li className="flex justify-between border-b border-petrol-200 pb-2">
                                    <span className="font-medium">Quinta-feira</span>
                                    <span>20:00 (Estudo)</span>
                                </li>
                                <li className="flex justify-between border-b border-petrol-200 pb-2">
                                    <span className="font-medium">Sexta-feira</span>
                                    <span>20:00 (Oração)</span>
                                </li>
                                <li className="flex flex-col border-b border-petrol-200 pb-2">
                                    <div className="flex justify-between font-medium text-petrol-900">
                                        <span>Domingo</span>
                                    </div>
                                    <div className="flex justify-between text-xs text-petrol-600 mt-1">
                                        <span>1º Dom do mês</span>
                                        <span>09:30 (Culto/Ceia)</span>
                                    </div>
                                    <div className="flex justify-between text-xs text-petrol-600 mt-1">
                                        <span>Demais Domingos</span>
                                        <span>18:00 (Louvor)</span>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Localização */}
                    <div className="md:col-span-2 bg-white rounded-2xl border border-earth-stone/20 overflow-hidden relative group h-[450px]">
                        <div className="absolute inset-0 bg-gray-200">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3653.666133464244!2d-46.57762692388913!3d-23.68784867871211!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce43716d926317%3A0x62913c38d58c67c5!2sAv.%20Pres.%20Jo%C3%A3o%20Caf%C3%A9%20Filho%2C%202209%20-%20Dos%20Casas%2C%20S%C3%A3o%20Bernardo%20do%20Campo%20-%20SP%2C%2009812-000!5e0!3m2!1spt-BR!2sbr!4v1707937000000!5m2!1spt-BR!2sbr"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="grayscale hover:grayscale-0 transition-all duration-700"
                            />
                        </div>
                        <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-sm">
                            <div className="flex items-start gap-3">
                                <MapPin className="text-earth-clay mt-1 shrink-0" size={20} />
                                <div>
                                    <h4 className="font-bold text-petrol-900">Nossa Localização</h4>
                                    <p className="text-sm text-earth-ground">Av. Presidente João Café Filho, 2209 - Bairro Assunção, SBC/SP</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Carrossel de Fotos */}
                    <div className="md:col-span-3 mt-6">
                        <h3 className="text-2xl font-bold text-petrol-900 mb-6 text-center">Nossa Comunidade</h3>
                        <PhotoCarousel images={carouselImages} />
                    </div>

                </div>
            </div>
        </section>
    );
}
