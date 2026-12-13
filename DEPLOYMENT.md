# Hospedagem do Ritmo
- Vercel: https://ritmo-pi-blue.vercel.app
- Supabase: https://supabase.com/dashboard/project/mjrotwjspdhlocvkcnuq
- Projeto independente na organização 67, sem contratação de recursos pagos.
- API Express na função `api/index.js`; build conectado Vite.
- Banco PostgreSQL, schema privado `ritmo`, RLS e usuário dedicado (DDL em server/supabase-ritmo.sql).
- `DATABASE_URL` fica apenas nas variáveis secretas da Vercel. Não inclua credenciais no repositório.
- Estado desta cópia: frontend publicado, API respondeu HTTP 200 e consultou de fato a tabela companies do PostgreSQL. Ambos os perfis foram testados pelo navegador publicado. A CA oficial do Supabase é obtida via HTTPS e verificada antes da conexão; rejectUnauthorized fica habilitado. A versão de banca usa apenas dados fictícios e não é indicada a produção real.
- Limite de arquivo hospedado: 4 MB. Pagamentos não estão integrados.

## Deploy automático

O projeto `ritmo-pi` está conectado ao repositório GitHub `OtavioNotFound/Ritmo`. Os pushes na branch de produção disparam builds da Vercel; branches de trabalho permitem testar alterações em previews antes do merge. As variáveis secretas permanecem configuradas apenas na Vercel.
