# 📖 Log de Desenvolvimento - Palavra Viva (CESE)
*Última atualização: 13 de Maio de 2026*

## 🎯 Status Atual
O sistema está **100% Estável**. As funcionalidades de reconhecimento de usuário, listagem de planos, persistência de progresso e gamificação (XP) estão operacionais e testadas.

## 🛠️ Implementações Técnicas Realizadas

### 1. Backend (PHP/PDO)
- **`leitura.php`**: Implementada lógica de "Trava de Segurança". O plano só avança se o capítulo marcado for o esperado para o dia. XP e Versículos são computados apenas na primeira leitura do ciclo.
- **`planos.php`**: Sincronizado para gerenciar a entrada em planos e limpeza de registros antigos de forma resiliente.
- **`install_pv.php`**: Script de manutenção para reconstrução de tabelas e garantia de integridade do esquema (MySQL).

### 2. Banco de Dados (Estrutura)
- **`pv_usuario_planos_ativos`**: Armazena o `dia_atual` e o vínculo entre usuário e plano.
- **`pv_usuario_leituras`**: Registro de histórico. Usa `UNIQUE KEY` para evitar duplicidade de XP.
- **Integração Bíblia**: Consultas reais na tabela `versiculos` para contagem métrica de leitura.

### 3. Frontend (Next.js/React)
- **Modal de Conquista**: Experiência gamificada com gradientes, animações e feedback claro de ganho de XP.
- **Motor de Leitura**: Sincronização automática entre o plano escolhido e a tela da Bíblia.

## 📝 Regras de Negócio Fixadas
- **XP**: +10 Gotas por capítulo novo.
- **Versículos**: Contagem real baseada no banco de dados.
- **Reset**: Limpeza total de XP, Ofensiva e Histórico no Perfil.

## 🚀 Próximos Objetivos
1.  **Leaderboard**: Ranking de membros por XP.
2.  **Métricas Globais**: Termômetro de versículos lidos pela igreja toda na Home.
3.  **Sons de Conquista**: Feedback auditivo no modal de sucesso.
4.  **Admin v2**: Gráficos de engajamento para a liderança.

---
*Este documento serve como memória técnica para as próximas fases do projeto.*
