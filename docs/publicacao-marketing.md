# Divulgação pública isolada — Ritmo

A aplicação empresarial e o banco de dados não fazem parte deste site. O comando independente gera somente HTML estático, CSS, logo, avisos de apresentação, sitemap e robots. Nenhuma base de dados, API, bundle React, login demonstrativo, formulário ou rastreador é publicado.

## Build gratuito
- Comando: `node scripts/public-marketing.mjs`
- Diretório publicado: `dist-marketing` (não usar `dist` ou o diretório do repositório).
- Variável `RITMO_MARKETING_PUBLIC=1` somente para o projeto estático aprovado.
- `RITMO_MARKETING_ORIGIN=https://endereco-publico-real` (origem HTTPS estável; no Render, usa `RENDER_EXTERNAL_URL` quando fornecida).
- `GOOGLE_SITE_VERIFICATION`: opcional, código público de meta tag emitido pelo Search Console. Não incluir credenciais Google, nem senha.
- Sem autorização de publicação, a geração padrão é noindex e não anuncia sitemap.
- Manter o backend protegido e separado. Não adicionar links para o painel privado nem para contas demo. O site identifica o produto como beta fechado.

## Search Console
1. Usar propriedade por prefixo de URL com a origem publicada.
2. Selecionar tag HTML e configurar apenas o valor de content em GOOGLE_SITE_VERIFICATION.
3. Rebuild do site estático e checar a meta tag na página inicial.
4. Verificar propriedade, enviar sitemap.xml, inspecionar / e solicitar indexação.
5. Monitorar o relatório de indexação; não há garantia de indexação nem prazo.
