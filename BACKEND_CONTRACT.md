# API REST — Ritmo V3

Implementação em JavaScript/Express. Base `/api/v1`. JSON, Bearer token em memória, upload multipart. Erros: `{"message":"..."}`. O app usa as respostas reais e não grava dados conectados no localStorage.

| Método | Endpoint | Uso |
|---|---|---|
| GET | /health | saúde e indicador de piloto |
| POST | /auth/company/login | email, password |
| POST | /auth/employee/login | code |
| POST | /auth/logout | invalida a sessão |
| GET | /me | perfil, empresa, papel, preferências |
| PATCH | /me/preferences | dark, large, calm |
| GET | /employees | gestor: colaboradores da empresa |
| POST | /employees | name, role, sector; retorna accessCode único na criação |
| POST | /employees/:id/access-code | gestor: rotaciona código e invalida sessões anteriores |
| GET | /procedures | gestor: procedimentos da empresa |
| POST | /procedures | name, sector, status, icon, steps |
| PATCH | /procedures/:id | campos alterados e version atual obrigatória |
| PUT | /procedures/:id/assignments | employeeIds |
| GET | /me/tasks | publicados e atribuídos, com completedSteps |
| PUT | /me/tasks/:id/progress | completedSteps, versionId |
| POST | /help-requests | colaborador: procedureId e stepIndex opcionais |
| GET | /help-requests | gestor: empresa; colaborador: seus pedidos |
| POST | /help-requests/:id/resolve | gestor: note |
| POST | /media | gestor: multipart file, até 8 MB; MIME real verificado |
| GET | /media/:id | mídia protegida, escopo da empresa e atribuição |
| GET | /subscription | plano e status (piloto) |
| POST | /subscription/checkout | não implementado: 501, cobrança desabilitada |

Procedimento possui steps [{title,detail,mediaId?,media,mediaType?}], version (inteiro), assigned e status ('Publicado' ou 'Rascunho'). Alterar conteúdo de etapas incrementa versão e reinicia progresso relacionado. O servidor rejeita progresso de versão antiga, acesso de outro perfil/empresa e avanço além de uma etapa. Não há ranking nem diagnóstico. Os códigos de acesso rotacionáveis não são convites de uso único nem autenticação MFA; são credenciais do piloto. Use provisionamento seguro antes de produção.

A configuração de pagamento ainda é prevista, não funcional.
