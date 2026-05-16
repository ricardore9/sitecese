'use client';

import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Heart, Cross, Sunrise, BookOpen, Mail, X, ChevronRight, Phone, Instagram, Facebook } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

// Modal Data
const salvationPoints = [
    {
        id: 1,
        title: "O Amor de Deus",
        icon: <Heart size={48} />,
        color: "text-blue-600",
        bg: "bg-blue-50",
        shortDesc: "Deus criou você para ter um relacionamento pessoal e eterno com Ele.",
        fullDesc: "Desde o princípio, o plano de Deus foi habitar com o ser humano. Ele nos criou à Sua imagem e semelhança, não por necessidade, mas por transbordar de amor.",
        verses: [
            { ref: "João 3:16", text: "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna." },
            { ref: "Jeremias 31:3", text: "Com amor eterno eu te amei; por isso, com benignidade te atraí." }
        ]
    },
    {
        id: 2,
        title: "A Separação",
        icon: <BookOpen size={48} />,
        color: "text-red-600",
        bg: "bg-red-50",
        shortDesc: "O pecado nos separou de Deus. Tentamos preencher esse vazio, mas nada satisfaz.",
        fullDesc: "O homem escolheu seu próprio caminho, desobedecendo a Deus. Essa escolha trouxe o pecado, que cria um abismo entre o Deus Santo e a humanidade.",
        verses: [
            { ref: "Romanos 3:23", text: "Porque todos pecaram e destituídos estão da glória de Deus." },
            { ref: "Isaías 59:2", text: "Mas as vossas iniquidades fazem separação entre vós e o vosso Deus." }
        ]
    },
    {
        id: 3,
        title: "A Cruz",
        icon: <Cross size={48} />,
        color: "text-purple-600",
        bg: "bg-purple-50",
        shortDesc: "Jesus pagou o preço pelos nossos pecados. Ele morreu para que pudéssemos viver.",
        fullDesc: "Deus, em sua justiça, não podia ignorar o pecado. Em sua misericórdia, Ele providenciou um substituto. Jesus levou sobre si a culpa que era nossa.",
        verses: [
            { ref: "Romanos 5:8", text: "Mas Deus prova o seu amor para conosco, em que Cristo morreu por nós, sendo nós ainda pecadores." },
            { ref: "1 Pedro 2:24", text: "Levando ele mesmo em seu corpo os nossos pecados sobre o madeiro, para que, mortos para os pecados, pudéssemos viver para a justiça." }
        ]
    },
    {
        id: 4,
        title: "A Vida",
        icon: <Sunrise size={48} />,
        color: "text-yellow-600",
        bg: "bg-yellow-50",
        shortDesc: "Jesus ressuscitou! A salvação é um presente gratuito. Basta crer e aceitar.",
        fullDesc: "A morte não pôde segurar Jesus. Sua ressurreição garante a nossa justificação e a promessa da vida eterna. Não é por obras, é pela fé.",
        verses: [
            { ref: "Efésios 2:8-9", text: "Porque pela graça sois salvos, por meio da fé; e isto não vem de vós, é dom de Deus. Não vem das obras, para que ninguém se glorie." },
            { ref: "Romanos 10:9", text: "Se com a tua boca confessares ao Senhor Jesus, e em teu coração creres que Deus o ressuscitou dentre os mortos, serás salvo." }
        ]
    }
];

export function JesusContent() {
    const [selectedPoint, setSelectedPoint] = useState<typeof salvationPoints[0] | null>(null);
    const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
    const [statusMsg, setStatusMsg] = useState('');
    const formRef = useRef<HTMLFormElement>(null);
    const searchParams = useSearchParams();

    useEffect(() => {
        const s = searchParams.get('status');
        if (s === 'success') {
            setFormStatus('success');
            setStatusMsg('Mensagem enviada com sucesso!');
        } else if (s === 'error') {
            setFormStatus('error');
            const msg = searchParams.get('msg');
            setStatusMsg(msg ? decodeURIComponent(msg) : 'Erro ao enviar mensagem.');
        }
    }, [searchParams]);

    const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormStatus('sending');

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get('name'),
            contact: formData.get('contact'),
            message: formData.get('message'),
            subject: 'Contato via Página Jesus'
        };

        try {
            const res = await fetch('/novo/api/contact.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            // Check if response is JSON
            const contentType = res.headers.get('content-type');
            if (contentType && contentType.indexOf('application/json') !== -1) {
                if (res.ok) {
                    setFormStatus('success');
                    setStatusMsg('Mensagem enviada com sucesso!');
                } else {
                    const err = await res.json();
                    throw new Error(err.message || 'Erro desconhecido');
                }
            } else {
                // Not JSON. It might be local dev returning raw PHP code, or Anti-Bot HTML challenge.
                const text = await res.text();
                if (text.trim().startsWith('<?php')) {
                    // It's local dev mode. Show a warning instead of submitting native form.
                    setFormStatus('error');
                    setStatusMsg('Atenção: O envio de e-mail PHP só funcionará no servidor oficial!');
                } else {
                    console.log('Background fetch blocked (likely Anti-Bot). Switching to standard submit.');
                    if (formRef.current) {
                        formRef.current.submit(); // Submit natively
                    }
                }
            }
        } catch (error) {
            console.error('Submission error:', error);
            // Fallback to standard submit in case of network error too
            if (formRef.current) {
                formRef.current.submit();
            }
        }
    };

    return (
        <>
            {/* Hero Section */}
            <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center text-center text-white overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <Image
                        src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?q=80&w=2070&auto=format&fit=crop"
                        alt="Céu estrelado"
                        fill
                        className="object-cover"
                        priority
                    />
                    <div className="absolute inset-0 bg-petrol-900/60 mix-blend-multiply" />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                </div>
                <div className="relative z-10 px-4 max-w-4xl mx-auto">
                    <span className="text-earth-sand font-bold tracking-widest uppercase text-sm mb-4 block animate-fade-in-up">
                        A Verdade que Liberta
                    </span>
                    <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 drop-shadow-lg animate-fade-in-up delay-100">
                        Quem é Jesus?
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-200 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
                        Ele não é apenas uma figura histórica. Ele é o Filho de Deus, o Salvador do mundo e a resposta para o anseio da sua alma.
                    </p>
                </div>
            </section>

            <main className="px-4 py-20">
                {/* Quem é Jesus */}
                <article className="max-w-4xl mx-auto mb-24 text-center">
                    <div className="w-16 h-1 bg-earth-clay mx-auto mb-8" />
                    <h2 className="text-3xl md:text-4xl font-serif font-bold text-petrol-900 mb-8">
                        Deus Conosco
                    </h2>
                    <div className="prose prose-lg prose-petrol mx-auto text-earth-ground text-justify leading-relaxed">
                        <p>
                            Jesus Cristo é a imagem visível do Deus invisível. A Bíblia nos conta que, por amor a nós,
                            Deus se fez homem e habitou entre nós. Ele viveu uma vida perfeita, sem pecado, ensinou sobre o Reino de Deus,
                            curou enfermos e trouxe esperança aos desesperados.
                        </p>
                        <p>
                            Mas sua missão ia além de ensinar. Ele veio para resolver o maior problema da humanidade:
                            a nossa separação de Deus causada pelo pecado.
                        </p>
                    </div>
                </article>

                {/* O Plano da Salvação Interativo */}
                <section className="bg-petrol-50 rounded-3xl p-8 md:p-16 max-w-7xl mx-auto mb-24">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-serif font-bold text-petrol-900 mb-4">
                            O Plano da Salvação
                        </h2>
                        <p className="text-earth-ground max-w-2xl mx-auto">
                            Clique nos cards abaixo para descobrir o que Deus fez por você.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {salvationPoints.map((point) => (
                            <motion.div
                                key={point.id}
                                layoutId={`card-${point.id}`}
                                onClick={() => setSelectedPoint(point)}
                                className="bg-white p-8 rounded-2xl shadow-sm border border-petrol-100 text-center cursor-pointer group hover:shadow-lg transition-all"
                                whileHover={{ y: -5 }}
                            >
                                <motion.div
                                    layoutId={`icon-${point.id}`}
                                    className={`${point.bg} w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${point.color} group-hover:scale-110 transition-transform`}
                                >
                                    {point.icon}
                                </motion.div>
                                <motion.h3 layoutId={`title-${point.id}`} className="text-xl font-bold text-petrol-900 mb-3">
                                    {point.title}
                                </motion.h3>
                                <p className="text-sm text-earth-ground">
                                    {point.shortDesc}
                                </p>
                                <div className="mt-4 text-petrol-500 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1 transition-opacity">
                                    Clique aqui <ChevronRight size={12} />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Modal */}
                <AnimatePresence>
                    {selectedPoint && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSelectedPoint(null)}
                                className="absolute inset-0 bg-petrol-950/60 backdrop-blur-sm"
                            />
                            <motion.div
                                layoutId={`card-${selectedPoint.id}`}
                                className="bg-white w-full max-w-2xl rounded-3xl p-8 md:p-12 relative z-10 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
                            >
                                <button
                                    onClick={() => setSelectedPoint(null)}
                                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500"
                                >
                                    <X size={24} />
                                </button>

                                <div className="flex flex-col md:flex-row gap-8 items-start">
                                    <motion.div
                                        layoutId={`icon-${selectedPoint.id}`}
                                        className={`${selectedPoint.bg} w-20 h-20 rounded-full flex items-center justify-center shrink-0 ${selectedPoint.color}`}
                                    >
                                        {selectedPoint.icon}
                                    </motion.div>
                                    <div>
                                        <motion.h3 layoutId={`title-${selectedPoint.id}`} className="text-3xl font-serif font-bold text-petrol-900 mb-4">
                                            {selectedPoint.title}
                                        </motion.h3>
                                        <p className="text-lg text-earth-ground mb-6 leading-relaxed">
                                            {selectedPoint.fullDesc}
                                        </p>

                                        <div className="bg-petrol-50 p-6 rounded-xl border-l-4 border-earth-clay space-y-4">
                                            {selectedPoint.verses.map((verse, idx) => (
                                                <div key={idx}>
                                                    <p className="italic text-petrol-800 font-serif text-lg">"{verse.text}"</p>
                                                    <p className="text-earth-clay font-bold text-sm mt-1">— {verse.ref}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Oração de Entrega */}
                <section className="max-w-4xl mx-auto mb-20 text-center px-4">
                    <div className="bg-petrol-900 text-petrol-50 p-8 md:p-12 rounded-3xl shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                        <h2 className="text-3xl font-serif font-bold mb-6 text-white">
                            Deseja aceitar a Jesus hoje?
                        </h2>
                        <p className="text-lg text-petrol-200 mb-8 max-w-2xl mx-auto">
                            Você pode fazer isso agora mesmo, onde estiver. Não é sobre palavras perfeitas, mas sobre um coração sincero.
                            Você pode orar assim:
                        </p>
                        <div className="bg-white/10 p-6 md:p-8 rounded-2xl backdrop-blur-sm border border-white/10 max-w-3xl mx-auto">
                            <p className="text-xl md:text-2xl font-serif italic leading-relaxed text-white">
                                "Senhor Jesus, eu reconheço que preciso de Ti. Eu creio que Tu morreste na cruz pelos meus pecados e ressuscitaste.
                                Eu abro o meu coração e Te convido a entrar em minha vida. Perdoa os meus erros.
                                Eu Te aceito como meu Senhor e Salvador. Amém."
                            </p>
                        </div>
                    </div>
                </section>

                {/* Contato / Formulário */}
                <section className="max-w-5xl mx-auto" id="contato">
                    <div className="grid md:grid-cols-2 gap-12 items-start">
                        <div>
                            <h2 className="text-3xl font-serif font-bold text-petrol-900 mb-6">
                                Quer caminhar conosco?
                            </h2>
                            <p className="text-lg text-earth-ground mb-8">
                                Se você fez essa oração, ou se tem dúvidas e gostaria de conversar, nós queremos estar ao seu lado.
                                Preencha o formulário ou nos chame nas redes sociais.
                            </p>

                            <div className="space-y-6">
                                <a
                                    href="mailto:contato@igrejacese.com.br"
                                    className="flex items-center gap-4 text-petrol-700 hover:text-earth-clay transition-colors group"
                                >
                                    <div className="bg-petrol-100 p-3 rounded-full group-hover:bg-earth-sand/20 transition-colors"><Mail size={20} /></div>
                                    <span className="font-medium">contato@igrejacese.com.br</span>
                                </a>

                                <div className="pt-6 border-t border-gray-100">
                                    <p className="text-sm text-petrol-500 mb-4 font-bold uppercase tracking-wider">Redes Sociais</p>
                                    <div className="flex gap-4">
                                        <a href="https://instagram.com/igrejacese" target="_blank" rel="noopener noreferrer" className="bg-white border border-gray-200 p-3 rounded-full text-pink-600 hover:bg-pink-50 hover:border-pink-200 transition-all shadow-sm hover:shadow-md">
                                            <Instagram size={24} />
                                        </a>
                                        <a href="https://facebook.com/igrejacese" target="_blank" rel="noopener noreferrer" className="bg-white border border-gray-200 p-3 rounded-full text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm hover:shadow-md">
                                            <Facebook size={24} />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-2xl border border-petrol-100 shadow-lg">
                            <form
                                ref={formRef}
                                action="/novo/api/contact.php"
                                method="POST"
                                onSubmit={handleContactSubmit}
                                className="space-y-4"
                            >
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-petrol-700 mb-1">Seu Nome</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        required
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-earth-clay focus:border-transparent outline-none transition-all"
                                        placeholder="Como devemos te chamar?"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="contact" className="block text-sm font-medium text-petrol-700 mb-1">WhatsApp ou E-mail</label>
                                    <input
                                        type="text"
                                        id="contact"
                                        name="contact"
                                        required
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-earth-clay focus:border-transparent outline-none transition-all"
                                        placeholder="(11) 99999-9999 ou seu@email.com"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="message" className="block text-sm font-medium text-petrol-700 mb-1">Mensagem ou Pedido de Oração</label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        rows={4}
                                        required
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-earth-clay focus:border-transparent outline-none transition-all"
                                        placeholder="Conte-nos um pouco sobre você..."
                                    ></textarea>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={formStatus === 'sending' || formStatus === 'success'}
                                >
                                    {formStatus === 'idle' && 'Enviar Mensagem'}
                                    {formStatus === 'sending' && 'Enviando...'}
                                    {formStatus === 'success' && 'Mensagem Enviada!'}
                                    {formStatus === 'error' && 'Erro. Tentando envio direto...'}
                                </Button>
                                {formStatus === 'error' && (
                                    <p className="text-red-600 text-sm text-center mt-2 bg-red-50 p-2 rounded">
                                        {statusMsg}
                                    </p>
                                )}
                                {formStatus === 'success' && (
                                    <p className="text-green-600 text-sm text-center mt-2 bg-green-50 p-2 rounded">
                                        {statusMsg}
                                    </p>
                                )}
                            </form>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
