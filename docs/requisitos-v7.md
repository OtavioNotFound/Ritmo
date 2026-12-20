# Ritmo V7 – operação e preparação comercial

## Entregas
- Revisão por versão: opção de exigir registro antes de publicar; salve rascunho, revise a versão persistida, publique. Prazo de 7 a 365 dias; painel de pendências e vencimentos. Um gestor pode revisar sua própria versão; não é segregação de funções nem certificação. Uma versão já publicada não é retirada automaticamente quando a revisão vence.
- Checklist: até 12 itens por etapa; servidor impede avanço sem confirmar todos. Ciência opcional no último passo e registro identificado por pessoa/versão; não é assinatura eletrônica certificada.
- QR Code: gerado localmente, download PNG; acesso preserva login e atribuição. O link aponta para o ambiente onde foi criado, por isso QR de preview deve ser reimpresso para produção.
- Cadastro de empresa piloto isolada (somente ambiente demo protegido), senha de 12 caracteres; empresa nova nasce vazia com limite de 10 colaboradores. Não usar dados reais; e-mail ainda não verificado e recuperação de senha não disponível.
- Assistente contextual: etapa publicada e atribuída com prioridade na busca; nenhuma fonte de outra empresa; IA generativa depende de segredo no servidor e permanece restrita à empresa fictícia original. Busca funciona sem chave.
- PDF com texto: extração local via PDF.js carregado sob demanda, até 5 MB/50 páginas/40 mil caracteres; revisão manual antes de publicar; sem OCR.
- Captura de tela voluntária: seleção nativa do navegador, uma imagem estática, revisão antes do envio. Não captura automaticamente cliques/rotina; navegador precisa implementar API de captura.
- Conexão instável: aviso de conexão, mantém instruções já carregadas em memória, sem confirmação falsa; repetição explícita. Não é modo offline persistente, não armazena documentos privados em cache local.
- Painel piloto: uso de colaboradores, limite efetivo, equipes, procedimentos publicados, confirmações; sem pagamento real e sem ROI inventado.

## Critérios de aceitação
- Tentar publicar versão com revisão exigida e sem registro deve retornar 409.
- Mudança de conteúdo ou regra de execução incrementa versão e reinicia progresso; revisão e ciência anteriores não valem para a nova versão.
- Checklist incompleto ou ciência omitida impede avanço; reenvio do último passo não cria registro duplicado.
- Colaboradores não leem revisão/ciências gerenciais; gestores de outra empresa não acessam procedimentos, sinais ou métricas.
- QR não é credencial; usuários não atribuídos não recebem o procedimento.
- Upload PDF/captura exige revisão humana; nenhum conteúdo enviado a provedor externo de OCR.
- Novas tabelas em esquema privado com RLS; migração aditiva.

## Antes de venda real
1. Isolar banco de produção do piloto e impedir acesso por versões antigas; os previews históricos foram mantidos e não possuem as regras V7. Não usar conta real ou dados reais nesses ambientes.
2. Autenticação completa: convite com expiração, verificação de e-mail, recuperação, MFA de gestores; perfis e permissões granulares com autorização no servidor, segregação real de revisor.
3. Política de retenção/exclusão, logs de segurança e backup/recuperação; validar acessibilidade com usuários e leitores de tela.
4. Plano de hospedagem adequado a uso comercial e definição de provedor de cobrança, webhook assinado, idempotência e cancelamento. Não aceitar pagamento antes disso.
5. Definir provedor de IA e política contratual para documentos da empresa; medir custo, latência e qualidade. Sem chaves no frontend.
6. Etapa futura: cache offline criptografado/revogável e fila de sincronização; OCR de PDF e captura automatizada de fluxo, integrações SSO/API.
