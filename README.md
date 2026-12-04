# NI TRANSPORTES — plataforma de agendamento

Aplicação web responsiva em Vite + TypeScript + Supabase. Mantém a identidade preto/dourado e o fluxo comercial definido para a Ni Transportes.

## O que está implementado no código

- Site público com serviços, formulário de solicitação, contato via WhatsApp e layout responsivo.
- Solicitações persistidas no Supabase por função SQL `create_booking`.
- Protocolo automático `NI-XXXXXXXX` gerado no banco.
- Consulta de andamento por protocolo + telefone, retornando somente protocolo, serviço, data/hora e status.
- Login administrativo por e-mail/senha Supabase Auth.
- Painel com listagem das últimas 100 solicitações e atualização de status.
- Perfis com papel `passenger`/`admin`; a promoção a administrador é manual e não pode ser feita pelo navegador.
- RLS habilitado nas tabelas e funções públicas com retorno mínimo.

## Ainda não está pronto / depende de terceiros

- Não existe projeto Supabase conectado, portanto não há banco online nem credenciais neste pacote.
- Não há hospedagem/publicação nem domínio configurado. `nitransportes.com.br` precisa ser registrado e apontado pelo proprietário.
- A imagem original do Onix usada no site anterior não veio junto com o HTML. O hero tem um destaque provisório; substitua por `public/ni_onix_hero.png` quando tiver o arquivo original e atualize o componente `car-art`.
- GPS/rastreamento ao vivo, pagamentos, notificações automáticas (WhatsApp/e-mail/SMS), orçamento automático, calendário operacional e integração com mapas não estão implementados.
- Não há verificação CAPTCHA/anti-spam nem limites de requisição. Antes de abrir ao público, configurar proteção contra abuso no Supabase/hosting.
- Não foi realizado teste integrado contra um projeto Supabase real porque não foram fornecidos URL/chave nem acesso ao projeto.

## Requisitos

- Node.js 20 ou superior e npm.
- Projeto Supabase (plano compatível com Auth e Postgres).

## Configuração local

1. Crie um projeto em https://supabase.com/.
2. No SQL Editor, execute integralmente `supabase/migrations/001_initial_schema.sql`.
3. Em Authentication → Providers, mantenha Email habilitado. Em Authentication → URL Configuration, configure as URLs locais e de produção.
4. Copie `.env.example` para `.env` e preencha:
   - `VITE_SUPABASE_URL`: Project URL.
   - `VITE_SUPABASE_ANON_KEY`: chave publishable/anon. Nunca use `service_role` no navegador.
   - `VITE_WHATSAPP`: telefone em formato internacional, apenas dígitos.
5. Instale e rode:

   ```bash
   npm install
   npm run dev
   ```

6. Acesse a URL local mostrada pelo Vite.

## Criar o primeiro administrador

1. No Supabase Dashboard → Authentication → Users, crie o usuário administrativo com e-mail e senha fortes.
2. Depois que o usuário aparecer em `auth.users`, execute no SQL Editor (substitua o e-mail):

   ```sql
   update public.profiles
   set role = 'admin', full_name = 'Administrador Ni Transportes'
   where id = (select id from auth.users where email = 'SEU-EMAIL');
   ```

3. Entre pelo botão “Área administrativa”. A conta criada pelo Dashboard recebe perfil automaticamente pelo trigger.
4. Não compartilhe a senha administrativa. Ative MFA no painel Supabase quando disponível.

## Publicação

1. Faça commit deste diretório em um repositório Git privado/público de sua escolha.
2. Publique em Vercel, Netlify ou hospedagem estática compatível com Vite.
3. Configure as mesmas variáveis `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e `VITE_WHATSAPP` no painel de ambiente do provedor.
4. Comando de build: `npm run build`. Diretório de saída: `dist`.
5. Configure a URL publicada em Supabase → Authentication → URL Configuration e inclua a origem em Redirect URLs.
6. Configure domínio e HTTPS no provedor de hospedagem e valide os fluxos descritos abaixo.

## Testes manuais obrigatórios antes de operar

- Solicitar corrida com dados válidos: deve retornar protocolo `NI-...`.
- Tentar data passada, campos vazios, telefone curto e mais de quatro passageiros: banco deve rejeitar.
- Consultar com protocolo + telefone correto: deve mostrar status.
- Consultar com protocolo correto e telefone incorreto: não deve revelar dados.
- Entrar com usuário comum: não deve abrir o painel.
- Entrar com administrador: deve listar solicitações e salvar status.
- Testar layout em celular, tablet e desktop.
- Confirmar que a chave `service_role` não está em `.env` do frontend nem no bundle publicado.

## Status dos agendamentos

- `pending`: Aguardando análise
- `approved`: Agendamento aprovado
- `in_progress`: Em andamento
- `completed`: Concluído
- `cancelled`: Cancelado

A solicitação não confirma automaticamente uma viagem. A aprovação é manual, conforme definido para a operação.
