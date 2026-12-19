# Catálogo em tempo real — configuração

O frontend subscreve o canal público `catalog-live-updates` usando `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. O servidor envia o evento `catalog_updated` após a persistência confirmar, usando o endpoint REST de Broadcast. O polling permanece como recuperação.

A persistência serverless existente continua a depender de `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` ou `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, e da tabela `store_state` no Supabase. Essas credenciais/tabela devem ser confirmadas antes de promover para produção; não usar chave publishable para gravação privilegiada.
