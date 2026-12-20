# Ritmo — Projeto Integrador (V3 conectada)

Apoio acessível a colaboradores no ambiente de trabalho. O software complementa, não substitui, a orientação humana.

## Iniciar o piloto completo

Requisito: Node.js 22+ (testado em Node 24). Na pasta do projeto:

```bash
npm ci
npm run start:pilot
```

Abra **http://localhost:3000**. Esse comando compila o React com a API ligada e inicia o servidor JavaScript + PostgreSQL local (PGlite). O banco é persistente em `.ritmo-data/postgres`, sem precisar instalar PostgreSQL separadamente para o piloto. A pasta não deve ser enviada a um repositório. No mesmo computador, dois navegadores compartilham os dados; em outros dispositivos, quando estiverem na mesma rede e houver acesso autorizado, use o endereço do computador que hospeda o piloto, porta 3000.

### Acessos de exemplo

Use o botão **Usar exemplo**, ou:

- Empresa: `camila@exemplo.com` / `ritmo-demo`
- Alex: `RITMO26`
- Marina: `RITMO-E2`
- Gabriel: `RITMO-E3`

O piloto usa exclusivamente dados fictícios. Não insira dados pessoais reais. O servidor não inicia o seed fictício quando NODE_ENV=production.

### Roteiro para a banca

1. Entre como empresa, crie um procedimento, escreva etapas curtas, escolha Publicar.
2. Atribua o procedimento ao Alex (Colaboradores/Procedimentos).
3. Troque para o perfil do Alex e abra a tarefa. Conclua as etapas ou solicite ajuda.
4. Entre como empresa e abra Solicitações; registre o atendimento.
5. Retorne ao Alex; o atendimento é registrado no servidor e aparece na área Ajuda. Solicitações são atualizadas a cada 8 segundos; use Atualizar dados para consultar novas atribuições.
6. Mostre modo escuro, texto maior, menos movimento e leitura em voz alta quando o navegador oferecer suporte.

### Modos de desenvolvimento

- `npm run dev`: V2 de demonstração offline, localStorage/IndexedDB.
- `npm run build`: build estático de demonstração, sem API.
- `npm run server:demo` + `npm run dev:connected` em terminais separados: V3 conectada com hot reload.
- `npm run build:connected`: build que usa `/api/v1` na mesma origem.
- `npm test`: testes de domínio e integração HTTP com PostgreSQL local.
- `npm run test:ui`: fluxo React integrado ao servidor em DOM simulado.

## Tecnologias

React 19 + Vite 6, JavaScript (sem TypeScript/Next.js), Express, PostgreSQL, PGlite para piloto local e driver pg para servidor PostgreSQL externo. Os testes usam SQL PostgreSQL real via PGlite. Conexão remota ao PostgreSQL do Supabase validada no piloto Vercel, com login dos dois perfis.

## Backend

- `server/schema.sql`: tabelas relacionais e índices.
- `server/app.js`: API REST, regra de acesso, validação de uploads, limites, login/pedidos de ajuda.
- `server/db.js`: PostgreSQL externo quando DATABASE_URL é definido, local persistente caso contrário.
- `server/auth.js`: senha com scrypt; tokens e códigos protegidos por hash; sessões de 12 horas. Códigos de colaboradores aleatórios e rotacionáveis; códigos fixos existem apenas no seed piloto.
- `src/components/Connected.jsx`: ligação entre API e interface aprovada; sessão somente em memória.

## Hospedagem

O piloto V3 conectado está hospedado em https://ritmo-pi-blue.vercel.app. A Vercel serve o build conectado e a API Express em api/index.js; o Supabase fornece PostgreSQL com schema privado e uma função de login dedicada. A conexão usa TLS com a CA oficial. Consulte DEPLOYMENT.md. A versão estática V2 permanece separada. O piloto público usa acessos de exemplo e apenas dados fictícios, não é um sistema de produção.

Não há integração real de pagamento. Planos são hipóteses para a banca; checkout retorna HTTP 501, sem cobrar. Não hospede dados reais sem revisão de LGPD, limites/retentativa, provisionamento de contas, segurança e política de retenção. O servidor tem rate limit básico, não é um sistema de produção auditado. O piloto conectado reaproveita a interface V2, com uma introdução simplificada após login.

## Piloto empresarial V4

- Equipes: crie grupos, associe colaboradores e atribua procedimentos publicados em lote.
- Central de dúvidas: compartilhada por empresa, sem guardar ID do autor; respostas oficiais são publicadas pelo gestor. Pedidos particulares continuam em Ajuda. Não informe dados pessoais nas perguntas.
- Ritmo AI: pesquisa nas respostas oficiais e procedimentos que o perfil pode acessar. Sem chave, mostra resultados de busca, não simula uma resposta de IA. O provedor opcional é configurado exclusivamente no servidor: `RITMO_AI_PROVIDER` (`nvidia`, `gemini` ou `deepseek`), `RITMO_AI_MODEL` (ID exato do painel escolhido) e `RITMO_AI_API_KEY`. A geração é habilitada apenas no piloto fictício, com teto compartilhado de 30 chamadas externas por empresa/dia, timeout e fallback de busca. Não habilite dados reais sem revisão de privacidade e termos do provedor.
- Banco hospedado: aplicar migration aditiva `server/migrations/workspace-v4-hosted.sql` no schema privado `ritmo` com grants/RLS para o papel `ritmo_api` antes de publicar.


## Ritmo V5 — dois pilares, uma plataforma

- **Operações:** equipes, procedimentos, biblioteca de conhecimento, trilhas de treinamento, modelos originais, central de dúvidas, assistente e panorama de indicadores.
- **Acesso:** preferências pessoais de leitura e experiência, modo escuro, texto maior, redução de movimento, alto contraste, espaçamento e atalhos de apoio. Não coleta diagnósticos e não cria uma conta separada.
- Biblioteca: texto direto e importação de TXT/Markdown (até 40 mil caracteres), documentos com versionamento e acesso por empresa ou equipe. Os documentos autorizados alimentam o assistente. PDF/DOCX, OCR e indexação vetorial ainda não disponíveis.
- Trilhas: procedimentos publicados na ordem escolhida pelo gestor, atribuição individual ou coletiva, teste opcional de múltipla escolha com correção no servidor e registro interno de conclusão; não emite certificado formal.
- Migração hospedada aditiva: `server/migrations/pillars-v5-hosted.sql`, com RLS, grants restritos e sem alterar registros V4.
- Os recursos de acessibilidade são implementações iniciais e ainda requerem auditoria de acessibilidade em navegadores e com usuários reais.
