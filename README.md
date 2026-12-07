# CONFERE 5S CLOUD 3.0
Atualize os arquivos no mesmo repositório e preserve .git e as variáveis Vercel. Faça backup antes. Não altere o banco master.

Administração: entre com master/admin e senha existente. Abra Administração para criar lojas, usuários, redefinir PIN e bloquear/liberar. Troque a senha master por uma senha forte de pelo menos 12 caracteres no painel; sessões serão encerradas. Novos masters exigem senha longa. Usuários de loja continuam com PIN de 6 números. Não compartilhe credenciais.

Perfis/conquistas e inteligência foram ocultados; demonstração e limpeza total foram retiradas da interface. Dados existentes permanecem.

Teste com lojas fictícias: criação, login, bloqueio, redefinição, isolamento entre lojas e gravação de auditoria. npm install; npm test. Não homologado em Atlas/Vercel. PIN tem risco residual; não há MFA. Histórico completo ainda trafega na API.

## 3.1
Checklist global em `confere5s_master.configuracoes` (ou banco master configurado). Apenas Master publica; usuários autenticados leem ao abrir/recarregar. Os critérios locais antigos ficam preservados, mas deixam de ser utilizados; revise e publique os critérios desejados no painel Master. Histórico mantém seus critérios originais quando registrados. Backup e lixeira retirados da navegação; recuperação emergencial aparece apenas se a sincronização falhar. Testar em ambiente de homologação antes de atualizar produção.

## 3.1.1
Corrige sobrescrita dos eventos de Administração Master e Sair pelo menu de navegação.

## 3.2
Login por código da loja e senha; master usa sua senha atual. PINs de usuários ativos da mesma loja devem ser distintos; duplicidade impede login até redefinição pelo Master. Limite de 100 usuários ativos por loja nesta versão. Backup por loja selecionada, sem credenciais, importação com revisão e proteção de semanas fechadas. Arquivos até 3,5 MB. Indicador de requisições. Testar em ambiente de homologação.
