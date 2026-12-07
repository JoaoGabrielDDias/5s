# CONFERE 5S CLOUD 2.1 — teste

Node 22; npm install; npm test. Envie os arquivos da raiz para GitHub privado. Vercel: Framework Other, Output Directory public, sem build command. Configure MONGODB_URI, MONGODB_MASTER_DB=confere5s_master e SETUP_TOKEN (gere com node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"). Não envie .env.

Teste /api/cloud?acao=status. Abra a raiz HTTPS, crie admin (senha de 12 caracteres), remova SETUP_TOKEN após ativação e redeploy. Cadastre loja pelo menu Administração. Atlas precisa de permissões para bancos master e lojas, índices e transações. Use cluster dedicado e permissões adequadas.

Teste duas lojas, dois navegadores, gravação, recarga, conflito e fechamento. Backup anterior: importe apenas em loja vazia. Preserve dados originais.

Limites: estado completo trafega a cada gravação; fotos e histórico podem exceder limites da plataforma. Sem atualização em tempo real, fila offline persistente, recuperação de senha ou auditoria de segurança. Não homologado para produção. Vercel Hobby é para uso pessoal não comercial.
