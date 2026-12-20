# Assinatura por conta — preparação da V1
- Cada pessoa ativa (gestor, operador ou colaborador) ocupa uma conta. O proprietário também conta.
- O preço provisório de R$ 12,90/conta/mês é uma hipótese para validação, não um preço contratado.
- Todos os assentos incluem os dois pilares e os recursos essenciais de acessibilidade.
- Em produção, o limite inicial é 10 contas totais. O limite é armazenado no banco, não no navegador. Adicionar colaboradores e concluir convites exige vaga; as transações bloqueiam a linha da empresa. Revogar o acesso libera uma vaga e preserva o histórico. Convites pendentes não reservam vagas.
- O beta público preserva os limites antigos e não recebe dados reais.
- /subscription/quote calcula a simulação no servidor, sem conceder acesso nem iniciar pagamento. /subscription/checkout permanece desativado.
- Próximo passo: selecionar provedor, testar checkout hospedado, validar notificações autenticadas e idempotentes, conciliar pagamentos e implementar renovação, inadimplência, alterações e cancelamentos. Não armazenar cartões.
- SMTP: configurar RITMO_MAIL_PROVIDER=smtp, RITMO_SMTP_HOST, RITMO_SMTP_PORT (587 ou 465), RITMO_SMTP_USER, RITMO_SMTP_PASS, RITMO_MAIL_FROM, RITMO_PUBLIC_ORIGIN. Nunca usar variáveis VITE_ ou enviar a senha em chat. O host pode bloquear conexões SMTP; validar conexão e entrega antes de lançar.
- Geração de produção: scripts/production-schema.mjs usa schema.sql (inclui seat_limit). Não aplicar em piloto existente. Nenhum deploy comercial antes da aprovação.
