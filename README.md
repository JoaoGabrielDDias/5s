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

## 3.3 — gravação de avaliações
POST saveAudit grava uma avaliação em transação com confirmação majority e incrementa a revisão. O navegador mantém uma avaliação pendente por loja em localStorage e tenta novamente ao abrir ou recuperar conexão. Não limpe os dados do navegador enquanto houver pendência. Conflitos exigem intervenção; não sobrescrevemos outra avaliação. Outras operações ainda usam o fluxo antigo de estado completo. Teste em loja fictícia, incluindo perda de conexão, recarga e dois aparelhos. Não homologado em Atlas/Vercel.

## 4.0 beta
Menu rolável com Master no topo, login reformulado, Sobre e voltar ao topo. Visão regional exclusiva Master, por mês, com aderência ponderada pelos critérios aplicáveis e quantidade de avaliações. Falhas por loja são indicadas. Sem alterações no esquema de dados. Testar em celular e desktop, inclusive login master e usuário comum, antes de produção. PWA, notificações, armazenamento externo de fotos e 2FA não incluídos. Mantém fila de uma avaliação pendente por loja/aparelho da 3.3.

## 4.1 beta parcial
Configure MFA_ENCRYPTION_KEY na Vercel com 32 bytes hex aleatórios (node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"). Preserve a chave em backup seguro. Master pode ativar TOTP por chave manual e guardar códigos de recuperação. Não há QR nem desativação pela interface. PWA básica sem cache de dados. Fila anterior permanece limitada a uma avaliação. Notificações, fotos antes/depois, auditoria completa e central de versões ainda não implementadas. Testar em ambiente separado.

### 4.3 Beta
Dashboard diário separado do relatório mensal, cobertura e aderência independentes, semana até hoje sem ausências justificadas ou dias futuros no cálculo. Plano de ação desativado e não gerado em novas avaliações; dados antigos preservados. Backend e fluxo de gravação 4.2 mantidos.

## 4.4 Beta — Portal do Colaborador
Gestor ou Master com loja selecionada: menu Gestão de colaboradores. Cadastre matrícula, nome e senha temporária (mínimo 8 caracteres). Vincule explicitamente cada responsabilidade mensal ao colaborador correto; confirme o nome e mês antes de liberar histórico. Repita ao mudar de mês ou responsabilidade. Não reutilize uma mesma identidade mensal para pessoas diferentes. O portal não altera avaliações existentes. O colaborador marca Acesso do colaborador no login, informa loja, matrícula e senha e troca a senha inicial. Ranking inclui colaboradores ativos vinculados com pelo menos três avaliações no mês. Evidências são consultadas sob demanda. Feedbacks independentes das avaliações, com confirmação de leitura. Não há migração automática de nomes, notificações push, certificados ou recuperação de vínculos incorretos pela interface nesta beta. Faça backup e homologue com uma loja de teste. As coleções portal_links e portal_feedback não integram o backup legado de avaliações. Não altere variáveis existentes.

## 4.8 — Login unificado
Use código real da loja, matrícula e senha. Master: matrícula 105400, senha Master anterior e MFA anterior (se ativo). A conta existente master:admin é preservada; nome e login são atualizados após autenticação completa. O código master só é aceito como código de loja quando não há lojas ativas (bootstrap). Gestores antigos usam o identificador de usuário já cadastrado no campo matrícula, e o PIN existente; consulte a lista Master antes de publicar. Não há conversão automática de identificadores antigos de gestores em matrículas desconhecidas. Colaboradores usam matrícula e senha existentes. Colisões de matrícula entre gestor e colaborador na mesma loja são rejeitadas. A rota /colaborador permanece compatível e exibe o mesmo login. Faça backup e teste os três perfis antes de liberar. Para rollback, preserve o ZIP 4.7; o ID e hash da conta Master permanecem iguais.

## 5.4 Professional Experience
Dashboard de gestão com indicadores diários e semanais separados, cobertura por dia, ranking parcial e atalhos. Central Master com abas de visão regional, usuários, segurança e dados/checklist, busca de lojas e indicadores de falha de consulta. Tema claro compartilhado e ajustes responsivos. API, autenticação e persistência mantidas da 5.1. Não há migração de banco. Testes unitários existentes e sintaxe validados; testes de navegador e integração real pendentes. Não inclui otimização de consultas MongoDB nem novos índices.

## 6.4 BETA
- Ranking semanal (segunda a domingo, mínimo de 3 avaliações, empate por nota), comparativo com semana anterior e medalhas automáticas. Semanas que cruzam meses usam a semana completa, até a data atual.
- Câmera e galeria combináveis, até duas fotos. Mantida a compressão JPEG existente (800 px, qualidade 0,55), pois a alteração de compressão não foi selecionada.
- Master: selecione loja 254/0254, abra Cadastrar Andreza e defina PIN individual de seis dígitos. Nenhuma conta existente é sobrescrita. Andreza pode alterar o PIN pelo menu. Não há troca obrigatória nesta versão. O avaliador de novos registros é definido no servidor pela sessão; históricos permanecem.
- Central de armazenamento Master: consulta dbStats/collStats das bases cadastradas, dados e índices, contagem e bytes Base64 das fotos de avaliações, por mês. Estimativa lógica, não necessariamente igual ao Atlas; depende de permissões dos comandos. Sem migração ou alteração de variáveis de ambiente.
- Antes de publicar: sincronize pendências e exporte backup. Teste câmera em Android/iOS e permissões Atlas em ambiente de teste.
