'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { ChevronDown, Calendar, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export function HeroSection() {
    const [nextService, setNextService] = useState<{ name: string; time: string; day: string } | null>(null);

    useEffect(() => {
        const getNextService = () => {
            const now = new Date();
            const dayToCheck = new Date(now);

            // Limit checks to 14 days to avoid infinite loops
            for (let i = 0; i < 14; i++) {
                const dayOfWeek = dayToCheck.getDay(); // 0 = Sun, 1 = Mon, ...
                const date = dayToCheck.getDate(); // 1-31

                // Helper to check time if it's today
                const isToday = i === 0;
                const currentHour = now.getHours();
                const currentMin = now.getMinutes();
                const isBefore = (h: number, m: number) => {
                    if (!isToday) return true;
                    return h > currentHour || (h === currentHour && m > currentMin);
                };

                // Schedule Logic from VisitorHub
                // Tue 14:00 Oração
                if (dayOfWeek === 2 && isBefore(14, 0)) return { name: "Tarde de Oração", time: "14:00", day: isToday ? "Hoje" : "Terça-feira" };

                // Thu 20:00 Estudo
                if (dayOfWeek === 4 && isBefore(20, 0)) return { name: "Estudo Bíblico", time: "20:00", day: isToday ? "Hoje" : "Quinta-feira" };

                // Fri 20:00 Oração
                if (dayOfWeek === 5 && isBefore(20, 0)) return { name: "Noite de Oração", time: "20:00", day: isToday ? "Hoje" : "Sexta-feira" };

                // Sun Logic
                if (dayOfWeek === 0) {
                    // Check if 1st Sunday
                    // Logic: Find the first Sunday of this month
                    const firstDayOfMonth = new Date(dayToCheck.getFullYear(), dayToCheck.getMonth(), 1);
                    let firstSundayDate = 1;
                    const firstDayWeekday = firstDayOfMonth.getDay();
                    // if starts on Sun (0), 1st is Sun. If Mon (1), 1st Sunday is 7th (1 + (7-1)).
                    // Formula: 1 + (7 - weekday) % 7
                    const offset = (7 - firstDayWeekday) % 7;
                    firstSundayDate = 1 + offset;

                    const isFirstSunday = date === firstSundayDate;

                    if (isFirstSunday) {
                        if (isBefore(9, 30)) return { name: "Culto e Santa Ceia", time: "09:30", day: isToday ? "Hoje" : "Domingo" };
                    } else {
                        // Other Sundays
                        if (isBefore(18, 0)) return { name: "Culto de Louvor", time: "18:00", day: isToday ? "Hoje" : "Domingo" };
                    }
                }

                // Move to next day
                dayToCheck.setDate(dayToCheck.getDate() + 1);
                // Reset time check for next days (already handled by !isToday logic check, mainly for loop structure)
                dayToCheck.setHours(0, 0, 0, 0);
            }
            return null;
        };

        setNextService(getNextService());
    }, []);

    return (
        <section className="relative h-screen min-h-[600px] w-full overflow-hidden flex items-center justify-center text-center text-white">
            {/* Background Video Placeholder */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-petrol-950/40 z-10" />
                <div className="absolute inset-0 bg-gradient-to-t from-petrol-950 via-transparent to-transparent z-10" />
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                    poster="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1200&q=80"
                >
                    <source src="https://assets.mixkit.co/videos/preview/mixkit-white-clouds-sky-loop-21160-large.mp4" type="video/mp4" />
                </video>
            </div>

            {/* Content */}
            <div className="relative z-20 px-4 max-w-4xl mx-auto flex flex-col items-center gap-6">

                {/* Logo */}
                <motion.img
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    src="/novo/images/logo-cese-br.png"
                    alt="Logo Igreja CESE"
                    className="h-24 md:h-32 w-auto object-contain mb-2 drop-shadow-2xl"
                />

                {/* Próximo Culto Badge */}
                {nextService && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="flex items-center gap-3 bg-earth-clay/90 text-white px-5 py-2 rounded-full backdrop-blur-md shadow-lg border border-white/20"
                    >
                        <Calendar size={16} className="text-white" />
                        <span className="text-sm font-bold uppercase tracking-wider">
                            Próximo Culto: {nextService.day} às {nextService.time} • {nextService.name}
                        </span>
                    </motion.div>
                )}

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold leading-tight drop-shadow-lg mt-2"
                >
                    Uma igreja que <br /> ama a Deus
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                    className="text-lg md:text-xl text-gray-200 max-w-2xl drop-shadow-md"
                >
                    Comunidade Evangélica Senhor dos Exércitos. Somos uma família apaixonada por Jesus e pelas pessoas.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.7 }}
                    className="flex flex-col sm:flex-row gap-4 mt-4"
                >
                    <Link href="/visita" className="w-full sm:w-auto">
                        <Button variant="secondary" size="lg" className="w-full rounded-full shadow-lg shadow-earth-clay/20" aria-label="Planeje sua visita">
                            Planeje sua Visita
                        </Button>
                    </Link>
                    <Link href="#contato" className="w-full sm:w-auto">
                        <Button variant="outline" size="lg" className="w-full rounded-full text-white border-white hover:bg-white hover:text-petrol-900 backdrop-blur-sm" aria-label="Fale conosco">
                            Fale Conosco
                        </Button>
                    </Link>
                </motion.div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 text-white/70"
            >
                <ChevronDown size={32} />
            </motion.div>
        </section>
    );
}
