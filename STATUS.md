# Status real da entrega

| Módulo | Situação | Observação |
|---|---|---|
| Site público e identidade preto/dourado | Implementado no código | Visual responsivo; arte do carro é provisória até inserir foto original |
| Formulário de solicitação | Implementado no código | Depende de Supabase configurado |
| Geração de protocolo | Implementado no SQL | `create_booking` gera protocolo no banco |
| Consulta do passageiro | Implementado no código e SQL | Protocolo + telefone; resposta limitada |
| Autenticação administrativa | Implementado no código | Supabase Auth e usuário admin manual |
| Painel e atualização de status | Implementado no código e SQL | Lista até 100 registros |
| RLS / permissões | Implementado na migration | Revisar após executar em projeto real |
| GPS ao vivo | Pendente | Não existe integração de localização |
| Pagamento online | Pendente | Nenhum gateway conectado |
| Mensagens automáticas | Pendente | WhatsApp é link de atendimento, não API automatizada |
| Hospedagem e domínio | Pendente | Exige contas e configuração do proprietário |
| Testes integrados reais | Pendente | Requer credenciais e ambiente Supabase real |
