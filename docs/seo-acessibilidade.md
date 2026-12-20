# Ritmo — mapa do site, descoberta e acessibilidade

## Objetivo
Preparar descoberta orgânica no Google sem investir em anúncios, extensões ou assinaturas. O site de apresentação não depende da API nem de JavaScript. O espaço de trabalho continua protegido; nunca usar dados de clientes para SEO.

## Arquitetura de informação
| Rota | Intenção de busca / público | Indexação futura |
|---|---|---|
| /conheca/ | Ritmo, software de procedimentos e treinamento | Sim |
| /conheca/operacoes/ | gestão de POPs, checklists e procedimentos | Sim |
| /conheca/acessibilidade/ | acessibilidade no trabalho, instruções acessíveis | Sim |
| /conheca/treinamento/ | onboarding, treinamento, central de dúvidas | Sim |
| / | entrar, QR, login, cadastro, recuperação | Não |
| /api/v1/* | dados autenticados | Não |
| /privacidade.html e /termos.html | avisos do piloto | Não, revisar antes de publicar |

Termos são hipóteses de intenção; não há volume de busca medido. Nenhuma promessa de posicionamento. Evitar páginas duplicadas, texto artificial ou alegações não verificadas. O conteúdo público atual descreve somente funcionalidades existentes ou claramente em preparação.

## Fluxos de navegação
- Visitante: apresentação → conhecer um pilar → entrar.
- Gestor: empresa → visão geral → Operações → procedimentos, equipes, treinamento e dúvidas → Acesso → preferências/apoio.
- Colaborador: entrada por código → meu dia → tarefas → etapas/checklist → dúvida/apoio → conclusão.
- Administrador: gerenciar operadores e colaboradores, permissões e convites.
- Todos: navegação por teclado, link de salto ao conteúdo, foco no conteúdo após mudança de seção, suporte humano.

## SEO técnico
- [x] HTML estático pré-renderizado com conteúdo real, uma H1, títulos e descrições distintos, idioma pt-BR, navegação com links reais.
- [x] Metadados Open Graph; sem fatos inventados ou marcação de avaliações.
- [x] Robôs: preview noindex, área privada noindex, sitemap só gerado com origem HTTPS + aprovação explícita de produção (`RITMO_SEO_INDEX=1`).
- [x] Sitemap lista somente quatro páginas de marketing. O domínio/base não foi definido; não anunciar um sitemap fictício.
- [ ] Validar estaticamente as rotas no domínio público, HTTP 200, canonicals e ausência de bloqueio de indexação nas páginas autorizadas. Confirmar 404 para páginas inexistentes.
- [ ] Search Console: no https://search.google.com/search-console adicionar propriedade **Prefixo do URL** da origem pública, verificar arquivo HTML fornecido pelo Google na raiz, enviar sitemap.xml, inspecionar /conheca/ e pedir indexação. Não requer domínio comprado se existir URL pública estável que permita verificação. Não usar domínio de preview protegido.
- [ ] Monitorar cliques, impressões, cobertura e consultas semanalmente. Reavaliar conteúdo conforme buscas reais.
- [ ] Criar estudos de caso e guias úteis com informações autorizadas e verificadas. Não publicar dados internos.

## Acessibilidade: objetivo WCAG 2.2 AA (não certificação)
- [x] Estrutura semântica e navegação por links nas páginas públicas, idioma, labels de navegação, indicador de página atual, foco visível, links de salto; HTML funcional sem scripts.
- [x] Salto ao conteúdo no login e painéis; foco ao navegar nas seções e etapas; botão de menu com estado expandido, Escape e retorno de foco; alvo maior em controles principais móveis.
- [ ] Auditoria manual em 320, 375, 768, 1440 px, zoom 200% e reflow a 400%; teclado, foco visível e não encoberto, ordem de tabulação, diálogos/menus, validação de formulários, contraste de temas, leitores NVDA/VoiceOver/TalkBack.
- [ ] Conferir leitura em voz alta, textos alternativos das imagens de procedimentos e legendas/transcrições para treinamento.
- [ ] Testar redução de movimento, preferências de acessibilidade e tarefas reais com pessoas com e sem deficiência.
- [ ] Corrigir problemas críticos antes de divulgar conformidade.

## Desempenho e ferramentas gratuitas
- [x] Páginas de marketing sem JS, fontes do sistema, CSS pequeno, imagens locais com dimensões, sem rastreadores. App continua em React/Vite.
- [ ] Chrome DevTools Lighthouse em modo mobile e desktop e axe DevTools (testes automáticos não substituem humanos).
- [ ] PageSpeed Insights: https://pagespeed.web.dev/ após URL pública. Metas de Core Web Vitals: LCP <= 2,5s, INP <= 200ms, CLS <= 0,1, percentil 75 de visitas reais. Não há dados reais suficientes no preview.
- [ ] Google Search Console para indexação; Google Trends para interesse relativo, sem prometer volume absoluto.
- [ ] Acompanhar os tamanhos de JS e imagens; chunk PDF já carregado sob demanda, mas ainda emite aviso de tamanho.

## Fontes
- https://developers.google.com/search/docs/fundamentals/seo-starter-guide?hl=pt-br
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://support.google.com/webmasters/answer/9008080?hl=pt-br
- https://support.google.com/webmasters/answer/9012289?hl=pt-br
- https://www.w3.org/TR/WCAG22/
- https://web.dev/articles/vitals

## Comandos
`npm test`, `npm run test:ui`, `npm run build:connected`.
`npm run marketing:preview` regenera os arquivos estáticos de desenvolvimento com noindex (não definir flags de produção).
O build regenera sitemap e metadados para o ambiente alvo. Nunca versionar segredos, arquivos de verificação de terceiros não autorizados nem URLs de prévias como canonicals.
