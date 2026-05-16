'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

const leaders = [
    {
        name: 'Pr. Daniel Rodrigues Bragança',
        role: 'Pastor Presidente',
        image: '/novo/images/pr-daniel.jpg'
    },
    {
        name: 'Pr. Daniel Rodrigues Bragança Filho',
        role: 'Pastor Auxiliar',
        image: '/novo/images/pr-danielfilho.jpg'
    },
    {
        name: 'Pr. José Eduardo Cicote',
        role: 'Pastor Auxiliar',
        image: '/novo/images/pr-eduardo.jpg'
    },
    {
        name: 'Pr. Amélio Oliveira',
        role: 'Pastor Auxiliar',
        image: '/novo/images/pr-amelio.jpg'
    },
    {
        name: 'Pr. Giovani Ribeiro',
        role: 'Pastor Auxiliar',
        image: '/novo/images/pr-giovani.jpg'
    },
    {
        name: 'Pr. Dirceu Volcov',
        role: 'Pastor Auxiliar',
        image: '/novo/images/pr-dirceu.jpg'
    },
    {
        name: 'Pb. Eudário Silva',
        role: 'Presbítero',
        image: '/novo/images/pb-eudario.jpg'
    }
];

export function LeadershipSection() {
    return (
        <section className="py-24 px-4 bg-white relative overflow-hidden" id="lideranca">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-petrol-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50" />

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-serif font-bold text-petrol-900 mt-2 mb-6">Nossa Liderança</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Pastor Presidente - Featured */}
                    <div className="lg:col-span-3 flex justify-center mb-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="bg-petrol-50 p-8 rounded-2xl border border-petrol-100 flex flex-col items-center text-center max-w-md w-full shadow-lg"
                        >
                            <div className="w-32 h-32 bg-petrol-200 rounded-full mb-6 flex items-center justify-center text-petrol-400 text-4xl font-serif overflow-hidden relative shrink-0">
                                {leaders[0].image ? (
                                    <Image src={leaders[0].image} alt={leaders[0].name} fill className="object-cover" sizes="128px" />
                                ) : (
                                    leaders[0].name.charAt(4)
                                )}
                            </div>
                            <h3 className="text-2xl font-bold text-petrol-900">{leaders[0].name}</h3>
                            <p className="text-earth-clay font-medium">{leaders[0].role}</p>
                        </motion.div>
                    </div>

                    {/* Other Leaders */}
                    {leaders.slice(1).map((leader, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white p-6 rounded-xl border border-gray-100 hover:border-petrol-100 hover:shadow-md transition-all flex items-center gap-4"
                        >
                            <div className="w-16 h-16 bg-gray-100 rounded-full shrink-0 flex items-center justify-center text-gray-400 font-serif text-xl overflow-hidden relative">
                                {leader.image ? (
                                    <Image src={leader.image} alt={leader.name} fill className="object-cover" sizes="64px" />
                                ) : (
                                    leader.name.charAt(4)
                                )}
                            </div>
                            <div>
                                <h4 className="font-bold text-petrol-900">{leader.name}</h4>
                                <p className="text-sm text-earth-ground">{leader.role}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
