# Ritmo — roteiro de lançamento V1 beta

## Prévia gratuita
A prévia usa dados fictícios e não recebe dados de empresas reais. O endereço
`/?inicio=1` apresenta os dois pilares. O login demonstrativo anterior permanece
disponível. A autenticação verificada e os convites são exclusivos da produção.

## Antes de liberar empresas reais
- [ ] Criar projeto PostgreSQL/Supabase separado do piloto, após confirmar custos e limites.
- [ ] Em um banco novo e vazio, gerar o SQL com `node scripts/production-schema.mjs > /tmp/ritmo-production.sql`, revisar e executar pelo editor SQL. Definir uma senha forte para o login restrito `ritmo_prod_api` por canal seguro; nunca incluí-la no repositório ou em mensagens.
- [ ] Configurar no ambiente de produção as variáveis de .env.example, incluindo o URL do banco exclusivo. A API verifica papel, marcador do ambiente e ausência de seed demo. Não reutilizar credenciais do piloto.
- [ ] Validar domínio do remetente e configurar SMTP ou Resend, remetente e origem HTTPS. Testar recebimento, expiração e reuso de links, mensagens e recuperação de senha com caixas reais.
- [ ] Substituir os dois avisos em public/ por termos e política de privacidade definitivos, revisados pelo responsável: identificação do controlador, contato, finalidades, retenção, direitos, fornecedores e tratamento de dados. Revisar o consentimento quando aplicável.
- [ ] Definir plano de backup/restauração, monitoramento, suporte, exclusão de conta e dados; avaliar MFA e acesso individual de colaboradores.
- [ ] Testar navegador real em 320/768/1440 px, teclado, leitor de tela, contraste e foco; validar com usuários reais.
- [ ] Configurar IA somente após revisar os termos de tratamento de dados do provedor, custo/limites e isolamento por empresa. A busca interna permanece disponível sem chave.
- [ ] Validar preço por conta, integração de cobrança em sandbox, webhook e gestão da assinatura; veja [assinaturas-v1.md](assinaturas-v1.md).
- [ ] Selecionar hospedagem compatível com uso comercial. Não ativar cobrança automática nem contratar serviços sem aprovação.
- [ ] Realizar smoke test em ambiente isolado: cadastro verificado, recuperação, convite/revogação, isolamento de organizações, procedimentos, atribuição, dúvidas anônimas e suporte.
- [ ] Somente então marcar RITMO_PUBLIC_RELEASE_APPROVED=1 no ambiente de produção e promover o deploy.

## Verificação local
`npm test`, `npm run build:connected`.
Os testes de e-mail usam transporte simulado; não comprovam entrega.
A geração do SQL não provisiona recursos nem instala credenciais.
