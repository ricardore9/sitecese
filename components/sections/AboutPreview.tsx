'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function AboutPreview() {
    return (
        <section className="py-24 px-4 bg-petrol-50 relative overflow-hidden">
            <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">

                {/* Text Content */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="z-10"
                >
                    <span className="text-earth-clay font-bold tracking-wider text-sm uppercase mb-2 block">Nossa História</span>
                    <h2 className="text-3xl md:text-4xl font-serif font-bold text-petrol-900 mb-6">Compromisso com a Palavra</h2>
                    <p className="text-lg text-earth-ground mb-6 leading-relaxed">
                        A nossa jornada começou em 15 de agosto de 1993, no coração do Bairro Assunção.
                        O que nasceu como um chamado para servir a Deus, transformou-se na Igreja CESE
                        — um lugar de refúgio, restauração e crescimento espiritual.
                    </p>
                    <Link
                        href="/sobre"
                        className="inline-flex items-center gap-2 text-petrol-700 font-bold hover:text-petrol-900 transition-colors group"
                    >
                        Conheça nossa história completa
                        <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
                    </Link>
                </motion.div>

                {/* Visual Element */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="relative h-[400px] rounded-2xl overflow-hidden shadow-xl bg-petrol-200"
                >
                    {/* Placeholder Gradient until real image is added */}
                    <div className="absolute inset-0 bg-gradient-to-br from-petrol-800 to-petrol-500 opacity-90" />
                    <div className="absolute inset-0 flex items-center justify-center p-8">
                        <blockquote className="text-white font-serif text-2xl text-center italic">
                            "Uma igreja viva, composta por pessoas que buscam a transformação através da verdade bíblica."
                        </blockquote>
                    </div>
                </motion.div>

            </div>
        </section>
    );
}
