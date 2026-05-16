import Link from 'next/link';

export function Footer() {
    return (
        <footer className="bg-petrol-950 text-petrol-200 py-12 border-t border-petrol-900">
            <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-8">
                <div className="col-span-1 md:col-span-2">
                    <h3 className="text-xl font-serif font-bold text-white mb-4">Igreja CESE</h3>
                    <p className="max-w-xs text-sm text-petrol-400 mb-6">
                        Comunidade Evangélica Senhor dos Exércitos.<br />
                        Levando a paz e a segurança do Evangelho para todos.
                    </p>
                    <div className="text-sm text-petrol-300 space-y-2">
                        <p>Av. Pres. João Café Filho, 2209 - Assunção, SBC/SP</p>
                        <p>E-mail: igrejacese@gmail.com</p>
                        <p className="text-xs text-petrol-500">CNPJ: 07.038.262/0001-94</p>
                        <div className="flex gap-4 mt-4">
                            <a href="https://instagram.com/igrejacese" className="hover:text-earth-sand transition-colors">Instagram</a>
                            <a href="https://facebook.com/igrejacese" className="hover:text-earth-sand transition-colors">Facebook</a>
                            <a href="https://youtube.com/igrejacese" className="hover:text-earth-sand transition-colors">YouTube</a>
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="font-bold text-white mb-4">Navegação</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link href="/" className="hover:text-earth-sand">Início</Link></li>
                        <li><Link href="/sobre" className="hover:text-earth-sand">Sobre Nós</Link></li>
                        <li><Link href="#sermons" className="hover:text-earth-sand">Mensagens</Link></li>
                        <li><Link href="#lideranca" className="hover:text-earth-sand">Liderança</Link></li>
                        <li><Link href="#visitor-hub" className="hover:text-earth-sand">Visite</Link></li>
                        <li><Link href="/artigos" className="hover:text-earth-sand">Estudos</Link></li>
                        <li><Link href="/jesus" className="text-earth-clay hover:text-earth-sand font-medium">Quem é Jesus?</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-bold text-white mb-4">Legal</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link href="/privacidade" className="hover:text-earth-sand">Política de Privacidade</Link></li>
                        <li><Link href="/admin" className="hover:text-earth-sand text-petrol-700">Área Administrativa</Link></li>
                    </ul>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-petrol-900 text-center text-xs text-petrol-600">
                <p>&copy; {new Date().getFullYear()} Igreja CESE. Todos os direitos reservados.</p>
            </div>
        </footer>
    );
}
