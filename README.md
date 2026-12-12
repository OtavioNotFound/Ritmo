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
