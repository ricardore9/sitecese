# Plano de Implementação: Palavra Viva (Ecossistema de Discipulado)

## 📌 Visão Geral
**Objetivo:** Transformar o site da igreja em uma plataforma de discipulado digital mobile-first.
**Variável Global:** `APP_NAME` dinâmico (permitindo alteração futura sem reescrever código).
**Público:** Toda a igreja (Iniciantes, Jovens, Adultos e Idosos).
**Prioridade UX:** Mobile-first absoluto, acessibilidade (tamanho de fonte, contraste), layout focado em leitura confortável e navegação por polegar.

---

## 🏗️ FASE 1: Configuração e Banco de Dados (Estrutura Segura)
1. **Configuração Global de Nome:**
   - Definir `NEXT_PUBLIC_APP_NAME="Palavra Viva"` no `.env` do Next.js.
   - Definir constante `APP_NAME` correspondente no backend PHP.
2. **Setup do Banco de Dados (Sufixo `pv_`):**
   - Garantir importação e checagem de índices na base `biblia_13V.sql` para alta performance em mobile.
   - Criar scripts SQL para as novas tabelas (sem alterar dados do site atual):
     - `pv_planos`, `pv_planos_detalhes`
     - `pv_usuario_leituras`, `pv_usuario_reflexoes`, `pv_usuario_favoritos`
     - `pv_selos`, `pv_usuario_selos`
     - `pv_grupos`, `pv_grupo_membros`, `pv_grupo_planos`, `pv_grupo_progresso`
   - **Sistema de XP:** Adicionar extensões à conta do usuário para rastrear `xp_acumulado`, `ofensiva_dias` (streak) e `nivel_espiritual`.

---

## ⚙️ FASE 2: Backend e Segurança (APIs em PHP)
1. **Integração de Autenticação:**
   - Reaproveitar o `login.php` e sistema de sessão existente para proteger as rotas `/api/pv/*`.
2. **APIs Essenciais:**
   - `GET /api/pv/biblia`: Busca rápida de livros, capítulos e suporte multi-versões.
   - `POST /api/pv/leitura/marcar`: Registra a leitura concluída, calcula a "ofensiva" (streak) e distribui o XP daquele dia.
3. **APIs de Gamificação e Social:**
   - `GET /api/pv/planos`: Listagem e inscrição em planos de leitura.
   - `POST /api/pv/reflexoes`: CRUD de reflexões (com forte sanitização contra ataques XSS para as públicas).
   - `GET /api/pv/grupos`: Gestão de cooperação entre membros.

---

## 📱 FASE 3: Frontend - Core UI e Dashboard (Next.js)
1. **Design System & Layout:**
   - Criar base de layout `Mobile-First` com "Bottom Navigation Bar" (Menu na parte inferior da tela) e botões largos.
   - Implementar tipografia moderna, acolhedora e com suporte para idosos (letras ajustáveis).
2. **Dashboard do Membro (`/dashboard` ou rota definida):**
   - Header com Saudação ("Bom dia, [Nome]") e progresso atual (Nível e XP).
   - Card principal com a "Leitura do Dia" baseada no plano ativo.
   - Resumo rápido das "Ofensivas" (🔥) e últimos selos ganhos.
   - Botões "Continuar Leitura" e "Escrever Reflexão".

---

## 📖 FASE 4: Módulo do Leitor Bíblico (Imersão)
1. **Experiência de Leitura:**
   - Menu simples de navegação (Livro > Capítulo > Versão).
   - Interface de leitura 100% limpa (sem distrações), rolagem suave.
2. **Interações:**
   - Tocar no versículo abre um menu inferior modal: "Favoritar", "Nota", "Copiar".
   - Botão "Marcar como Lido" flutuante ao final da página do capítulo.

---

## 🗺️ FASE 5: Planos de Leitura e Grupos
1. **Catálogo de Planos:**
   - Listagem dos planos oficiais (Aleatório, NT, Velho Testamento, etc.) com Nível (Iniciante, Profundo) e tempo estimado.
   - Sistema visual para mostrar quanto falta para completar o plano (barra de progresso).
2. **Grupos Cooperativos:**
   - Tela de gestão de grupos (Família, Ministério).
   - Painel do Grupo onde membros veem o progresso dos amigos e batem a meta juntos.

---

## 🎮 FASE 6: Gamificação (Incentivos e Perfil)
1. **Selo e Feedback Visual:**
   - Exibição de pop-ups sutis e comemorativos ao ganhar XP ou destravar um Selo exclusivo.
2. **Perfil Público do Membro:**
   - Exposição dos Selos conquistados e do "Nível de Crescimento".
   - Aba de reflexões públicas e histórico de planos concluídos.

---

## 🧪 FASE 7: Validação e Lançamento
- Execução do fluxo de auditoria padrão (`checklist.py`):
  - **Mobile Audit:** Validar se a experiência de toque (thumb zones) está perfeita.
  - **Segurança:** Check-up na injeção de dados das reflexões.
  - **Banco de Dados:** Testes de carga nas consultas dos versículos.
