import { Footer } from '@/components/layout/Footer';

export const metadata = {
    title: 'Política de Privacidade e Proteção de Dados (LGPD) - Igreja CESE',
    description: 'Nossa Política de Privacidade e Proteção de Dados de acordo com a Lei Geral de Proteção de Dados (LGPD).',
};

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-background">
            <main className="pt-32 pb-24 px-4">
                <article className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-petrol-50">

                    {/* Header */}
                    <div className="text-center mb-16">
                        <span className="text-earth-clay font-bold tracking-wider text-sm uppercase">LGPD</span>
                        <h1 className="text-3xl md:text-5xl font-serif font-bold text-petrol-900 mt-3 mb-6">
                            Política de Privacidade e Proteção de Dados
                        </h1>
                        <p className="text-earth-ground text-lg mb-6">
                            Comunidade Evangélica Senhor dos Exércitos<br />
                            CNPJ: 07.038.262/0001-94
                        </p>
                        <div className="w-24 h-1 bg-petrol-200 mx-auto rounded-full" />
                    </div>

                    {/* Content */}
                    <div className="prose prose-lg mx-auto text-earth-ground text-justify space-y-8 leading-relaxed max-w-none prose-headings:text-petrol-900 prose-headings:font-serif prose-h2:text-2xl prose-h2:font-bold prose-h2:border-b prose-h2:border-petrol-100 prose-h2:pb-2 prose-strong:text-petrol-800">
                        
                        <section>
                            <h2>1. Introdução</h2>
                            <p>
                                A <strong>Comunidade Evangélica Senhor dos Exércitos (IGREJA)</strong> valoriza a privacidade e a segurança das informações de seus membros, congregados, visitantes e colaboradores. Esta Política de Privacidade tem como objetivo demonstrar nosso compromisso com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 - LGPD), estabelecendo regras claras sobre como coletamos, usamos, armazenamos e protegemos seus dados pessoais.
                            </p>
                        </section>

                        <section>
                            <h2>2. Quais Dados Pessoais Coletamos?</h2>
                            <p>Para o regular funcionamento de nossas atividades religiosas e administrativas, podemos coletar os seguintes dados:</p>
                            <ul className="list-disc pl-6 space-y-2">
                                <li><strong>Dados Cadastrais:</strong> Nome completo, RG, CPF, data de nascimento, estado civil, profissão.</li>
                                <li><strong>Dados de Contato:</strong> Endereço residencial, e-mail, telefone/WhatsApp.</li>
                                <li><strong>Dados Sensíveis (Art. 5º, II da LGPD):</strong> Filiação religiosa, histórico de batismo, participação em ministérios, pedidos de oração e aconselhamento pastoral.</li>
                                <li><strong>Dados Financeiros:</strong> Informações relacionadas a dízimos, ofertas e doações (recibos, transferências bancárias, PIX), para fins de controle e prestação de contas.</li>
                                <li><strong>Imagem e Voz:</strong> Fotografias e gravações de áudio/vídeo durante cultos e eventos.</li>
                            </ul>
                        </section>

                        <section>
                            <h2>3. Para Quais Finalidades Utilizamos seus Dados?</h2>
                            <p>O tratamento de dados pessoais é realizado estritamente para as seguintes finalidades:</p>
                            <ul className="list-disc pl-6 space-y-2">
                                <li><strong>Gestão Eclesiástica:</strong> Cadastro de membros, controle de congregação, organização de turmas (escola bíblica, ministério infantil), emissão de certificados de batismo ou casamento religioso.</li>
                                <li><strong>Aconselhamento e Cuidado Pastoral:</strong> Acompanhamento espiritual, visitas e assistência social.</li>
                                <li><strong>Comunicação Institucional:</strong> Envio de avisos, boletins informativos, convites para eventos e escalas de voluntários via e-mail ou aplicativos de mensagens.</li>
                                <li><strong>Cumprimento de Obrigação Legal:</strong> Registros contábeis, emissão de recibos de doações e cumprimento de exigências fiscais e trabalhistas (no caso de funcionários ou prestadores de serviço).</li>
                                <li><strong>Evangelismo e Divulgação:</strong> Uso de imagem e voz em redes sociais e transmissões oficiais da Igreja (mediante consentimento prévio, quando aplicável).</li>
                            </ul>
                        </section>

                        <section>
                            <h2>4. Bases Legais para o Tratamento</h2>
                            <p>Nós tratamos seus dados pessoais amparados pelas seguintes bases legais da LGPD:</p>
                            <ul className="list-disc pl-6 space-y-2">
                                <li><strong>Consentimento (Art. 7º, I e Art. 11, I):</strong> Para uso de imagem/voz, envio de comunicações específicas e tratamento de dados de menores de idade (coletado através dos pais ou responsáveis).</li>
                                <li><strong>Legítimo Interesse (Art. 7º, IX):</strong> Para o apoio e promoção das atividades da Igreja, sempre respeitando as expectativas e direitos fundamentais dos titulares.</li>
                                <li><strong>Exercício Regular de Direitos (Art. 7º, VI):</strong> Em processos judiciais, administrativos ou arbitrais.</li>
                                <li><strong>Obrigação Legal ou Regulatória (Art. 7º, II):</strong> Para cumprimento de leis fiscais e contábeis.</li>
                            </ul>
                        </section>

                        <section>
                            <h2>5. Compartilhamento de Dados</h2>
                            <p>A IGREJA não vende, aluga ou comercializa seus dados pessoais. O compartilhamento ocorre apenas quando estritamente necessário com:</p>
                            <ul className="list-disc pl-6 space-y-2">
                                <li><strong>Fornecedores de Tecnologia:</strong> Sistemas de gestão de igrejas, plataformas de armazenamento em nuvem e empresas de disparo de e-mails, que também devem estar adequados à LGPD.</li>
                                <li><strong>Assessoria Contábil e Jurídica:</strong> Para o cumprimento de obrigações fiscais e legais da instituição.</li>
                                <li><strong>Órgãos Governamentais:</strong> Mediante ordem judicial ou obrigação legal.</li>
                            </ul>
                        </section>

                        <section>
                            <h2>6. Armazenamento e Segurança dos Dados</h2>
                            <p>
                                Implementamos medidas técnicas e organizacionais para proteger seus dados contra acessos não autorizados, perda, destruição ou alteração indevida. Os dados são armazenados apenas pelo tempo necessário para cumprir as finalidades para as quais foram coletados ou para cumprimento de obrigações legais de retenção.
                            </p>
                        </section>

                        <section>
                            <h2>7. Direitos do Titular dos Dados</h2>
                            <p>De acordo com o Art. 18 da LGPD, você tem o direito de:</p>
                            <ul className="list-disc pl-6 space-y-2">
                                <li>Confirmar a existência de tratamento de seus dados;</li>
                                <li>Acessar os dados que possuímos sobre você;</li>
                                <li>Solicitar a correção de dados incompletos, inexatos ou desatualizados;</li>
                                <li>Solicitar a anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos;</li>
                                <li>Revogar o consentimento a qualquer momento;</li>
                                <li>Solicitar a exclusão de seus dados pessoais do nosso banco de dados (exceto quando a manutenção for exigida por lei).</li>
                            </ul>
                        </section>

                        <section>
                            <h2>8. Como Entrar em Contato</h2>
                            <p>
                                Para exercer seus direitos, tirar dúvidas ou fazer solicitações relacionadas a esta Política de Privacidade, entre em contato com nosso Encarregado pelo Tratamento de Dados Pessoais (DPO) através do e-mail oficial:
                            </p>
                            <div className="bg-petrol-50 p-6 rounded-xl my-6 border-l-4 border-petrol-500 text-center font-medium">
                                E-mail: <a href="mailto:igrejacese@gmail.com" className="text-petrol-700 hover:text-petrol-900 underline">igrejacese@gmail.com</a>
                            </div>
                            <p className="text-sm text-earth-stone mt-8 border-t border-petrol-100 pt-6">
                                <strong>Atualização:</strong> Esta Política de Privacidade pode passar por atualizações para refletir melhorias em nossos processos ou mudanças na legislação. Recomendamos a leitura periódica.
                            </p>
                        </section>

                    </div>
                </article>
            </main>
            <Footer />
        </div>
    );
}
