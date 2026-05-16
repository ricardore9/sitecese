'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';

const formSchema = z.object({
    name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres." }),
    contact: z.string().min(5, { message: "Informe um contato válido." }),
    preference: z.enum(['whatsapp', 'email']),
    message: z.string().optional(),
});

export function ConnectForm() {
    const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            preference: 'whatsapp'
        }
    });

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        try {
            const payload = {
                name: data.name,
                contact: data.contact,
                message: `Preferencia: ${data.preference}\n\n${data.message || 'Sem mensagem adicional.'}`,
                subject: 'Novo Contato - Vamos Caminhar Juntos (Página Inicial)'
            };
            
            const res = await fetch('/novo/api/contact.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            // Tratamento simplificado
            if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
                alert("Obrigado! Entraremos em contato em breve.");
                reset();
            } else {
                // Locally in dev, this will hit because it returns PHP plain text
                alert("No ambiente local (dev) o envio de e-mail via PHP não funciona. Ele só funcionará quando o site estiver no servidor oficial!");
                reset();
            }
        } catch (e) {
            console.error(e);
            alert("Erro ao enviar. Verifique sua conexão e tente novamente.");
        }
    };

    return (
        <section className="py-24 bg-petrol-900 text-white relative overflow-hidden" id="connect">
            {/* Background Texture/Pattern */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />

            <div className="max-w-4xl mx-auto px-4 relative z-10 grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">Vamos caminhar juntos?</h2>
                    <p className="text-petrol-200 mb-8 text-lg">
                        Gostaríamos de conhecer você. Preencha o formulário e nossa equipe de acolhimento entrará em contato.
                    </p>
                </div>

                <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium mb-2 text-petrol-100">Como podemos te chamar?</label>
                            <input
                                {...register('name')}
                                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-earth-clay transition-all"
                                placeholder="Seu nome"
                            />
                            {errors.name && <span className="text-red-400 text-sm mt-1">{errors.name.message}</span>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-petrol-100">Seu Contato</label>
                            <input
                                {...register('contact')}
                                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-earth-clay transition-all"
                                placeholder="(11) 99999-9999 ou seu@email.com"
                            />
                            {errors.contact && <span className="text-red-400 text-sm mt-1">{errors.contact.message}</span>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-petrol-100">Como prefere ser contatado?</label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" value="whatsapp" {...register('preference')} className="accent-earth-clay w-4 h-4" />
                                    <span className="text-white">WhatsApp</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" value="email" {...register('preference')} className="accent-earth-clay w-4 h-4" />
                                    <span className="text-white">E-mail</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-petrol-100">Mensagem</label>
                            <textarea
                                {...register('message')}
                                rows={3}
                                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-earth-clay transition-all"
                                placeholder="Gostaria de pedir uma oração..."
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="secondary"
                            className="w-full py-4 text-lg font-bold shadow-lg shadow-earth-clay/20"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Enviando...' : 'Quero me conectar'}
                        </Button>
                    </form>
                </div>
            </div>
        </section>
    );
}
