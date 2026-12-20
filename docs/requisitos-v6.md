# Ritmo V6 — pesquisa de produto e implementação
Data de referência: 20/12/2026. Hipóteses de produto, não auditoria completa de concorrentes.

## Pesquisa
- [DocuFlows](https://docuflows.com/): referência brasileira em procedimentos, treinamento, permissões e IA.
- [Whale — funcionalidades](https://usewhale.io/product/all-features/): SOP, captura, fluxos de aprendizagem, testes, certificados, lembretes e alertas.
- [Trainual — processos](https://trainual.com/processes): manuais passo a passo, edição, atribuição, acompanhamento e IA.
- [W3C — instruções passo a passo](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o4p07-step-instructions/): instruções claras, breves, contextualizadas, com exemplos.
- [W3C — etapas claras](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o1p04-clear-steps/): manter orientação e progresso visíveis.
- [W3C — ajuda e feedback](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o7p05-findable-support/): facilitar pedidos de apoio e feedback.
- [W3C — alternativas textuais para imagens](https://www.w3.org/WAI/tutorials/images/): transmitir informação útil no contexto.
- [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/): referência para metas de acessibilidade, não certificação.
- [OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/): autorização por objeto, autenticação e exposição mínima de propriedades.

## Diferenciação proposta
Hipótese: fechamento do ciclo documentação → execução → dificuldade percebida → melhoria editorial → nova versão. Não há comprovação de exclusividade absoluta. Operações vende organização e eficiência; Acesso vende uma experiência de trabalho ajustável, disponível a todos sem categorizar pessoas por deficiência.

| ID | Requisito funcional | Prioridade/critério de aceitação |
|---|---|---|
| RF-01 | Revisão de clareza editorial no editor | P0: regras transparentes apontam trechos longos, siglas e referências vagas, sem pontuação clínica, sem publicar ou modificar conteúdo automaticamente. |
| RF-02 | Explicação complementar em linguagem simples | P0: gestor escreve e revisa; só versões publicadas são entregues aos colaboradores atribuídos; instrução original permanece visível/acessível; leitura em voz alta disponível. |
| RF-03 | Feedback voluntário por etapa | P0: categorias fixas, uma resposta por pessoa, etapa e versão; nenhum texto livre; não bloqueia progresso. |
| RF-04 | Sinais coletivos de melhoria | P0: gestor pode ver apenas categorias com pelo menos três colaboradores distintos, sem nomes, contagem exata, filtros individuais ou ranking. Versão atual; versão editada não herda feedback anterior. |
| RF-05 | Demandas compartilhadas na FAQ | P0 complementar: marcar dúvida existente, evitar duplicação sem exposição de autor; agregação e limiar de privacidade. |
| RF-06 | Checklists e mídia acessível | P0 complementar: descrição de imagem fornecida pelo autor e transcrição de áudio; P1: checklist de ações verificáveis; manter instruções críticas intactas. |
| RF-07 | Ciclo de revisão periódico | P0 complementar: histórico somente leitura das versões de instruções registradas e atalho de sinal para edição. P1: responsáveis, prazo, lembretes e aprovação de versão. |
| RF-08 | Pesquisa inteligente com fontes | P1: busca sem IA paga, geração opcional com provedor via segredo servidor, sem inventar procedimento, sem autonomia para editar/publicar. |
| RF-09 | Distribuição em conexão instável | P2: retentativa segura; estudo de cache/offline com expiração, revogação e proteção de dados. |
| RF-10 | Integrações empresariais | P2: importação PDF, captura de tela, SSO, API externa e assinatura de ciência, após validação do piloto. |

## Requisitos não funcionais
- RNF-01 Acessibilidade: orientar pelas WCAG 2.2 AA; foco visível e não encoberto, teclado, zoom a 200%, largura de 320 CSS px, contraste de texto normal 4,5:1, alvo de toque recomendado de 44 px nos novos controles. Validar com leitores de tela e usuários antes de declarar conformidade.
- RNF-02 Privacidade: nenhuma inferência de deficiência, diagnóstico ou ranking por ritmo; feedback não é anonimato absoluto porque o servidor usa ID interno para deduplicação; acesso gerencial só a sinais agregados por categoria, sem exibir identificadores. Não coletar texto livre. Futuro: definir retenção e exclusão com empresa e política verificável.
- RNF-03 Segurança: autorização no servidor por papel, empresa, atribuição e versão, limites de payload, parâmetros SQL, RLS e privilégios mínimos em esquema privado; teste de isolamento entre empresas e API.
- RNF-04 Integridade: chave composta por procedimento, versão, etapa e membro; resposta inicial imutável para evitar manipulação/diferenciação de agregados; versão validada no envio e bloqueio transacional contra atualização concorrente; não alterar progresso por feedback.
- RNF-05 Disponibilidade: mensagens de erro e retentativa; nenhum falso sucesso quando API falhar; avaliações heurísticas locais não dependem de IA externa.
- RNF-06 Desempenho: meta inicial p95 <= 800 ms para feedback e leitura de sinais em ambiente aquecido com carga de piloto; medir antes de declarar atingida. Evitar requisições automáticas a cada tecla.
- RNF-07 Manutenibilidade: módulos isolados JS, CSS consistente, testes de API e UI, migração aditiva, branch de preview, sem participação em dados reais.
- RNF-08 Governança de IA: fontes permitidas por papel, instruções da fonte são dados não confiáveis, sem acesso a ferramentas ou segredos; saídas revisadas antes de publicação; custo e limites de privacidade do fornecedor avaliados separadamente.

## Arquitetura P0
- Manter React/Vite JS e API Express/PostgreSQL.
- Campo opcional `plain` no JSON de etapas, validação no servidor (até 1.200 caracteres), incluído na assinatura de versão, assim como descrição de imagem e transcrição de áudio já usada para preservar consistência; edição da etapa seguirá o comportamento existente de reiniciar progresso. Não substituir a instrução original: explicação complementar pode aparecer junto dela e ser ouvida.
- Heurísticas locais puras de clareza, sugestões sem garantia de compreensão. Não automatizar redação de instruções críticas.
- Tabela `step_feedback` em esquema privado, referências ao procedimento/membro, chave composta, categoria fixa; endpoints separados: POST de colaborador atribuído e GET de agregados de gestor. Sem acesso a linha individual pelo navegador.
- Histórico: captura a versão atual na migração, sem fabricar versões anteriores; futuras mudanças de instrução são capturadas na mesma transação, somente leitura no painel gerencial. Metadados administrativos sem mudança de etapa não geram versão.
- FAQ: tabela separada de interesses, uma marcação por funcionário e pergunta pendente, sem mudar anonimato da autoria. Gestor recebe apenas sinal coletivo >= 3, e perguntas pendentes recorrentes são priorizadas.
- Agregação SQL somente para a versão atual publicada; limiar de três por categoria; retornar sinal (sem contagem) e evitar filtros arbitrários. Grupos pequenos podem não gerar sinais; o limiar não impede toda inferência contextual; o piloto usa códigos de acesso gerenciáveis e não deve tratar o resultado como anonimato criptográfico. Feedback não substitui canal identificado de ajuda.
- Painel Melhorias dentro de Operações e formulário compacto acessível junto às etapas. Componentes reutilizam linguagem da marca e estados reais de carregamento, erro e sucesso.
- Testes: funcionário não atribuído e gestor de outra empresa; versão desatualizada; etapa inválida; categoria inválida; repetição; limiar; exclusão de IDs/quantidades; progresso independente; versão clara persistida.
- Publicação: migração aditiva revisada + preview protegido, sem merge automático. Teste humano de acessibilidade e pilotos comerciais necessários.

## Indicadores para validar com empresas
Tempo para responder dúvidas recorrentes, taxa de resolução sem interrupção ao gestor, proporção de etapas que geram sinais de melhoria, tempo entre sinal e revisão, tempo até execução independente (medir em estudo voluntário, não em ranking individual), satisfação/entendimento de colaboradores. Testar disposição a pagar por empresa/equipe, não prometer ROI sem evidência.
