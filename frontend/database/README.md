# Supabase database configuration

- `migrations/001_bootstrap.sql`: existing PostgreSQL/pgvector and private storage bootstrap. Apply manually in the Supabase SQL Editor; repeat its hardening section after initial backend startup as documented.
- `supabase.ts`: optional browser-side client using only public URL and publishable/anon key.

Do not import SQL into the browser bundle, put service-role credentials here, or expose the private RAG tables. Database authorization, ingestion and privileged storage operations remain in the backend. The actual database is hosted by Supabase; local raw documents and RAG state live in backend/data.
