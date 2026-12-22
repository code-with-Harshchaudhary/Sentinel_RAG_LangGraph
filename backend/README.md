# Sentinel RAG Ops API

FastAPI backend for document parsing, vector and graph retrieval, Gemini generation, and PostgreSQL/Supabase storage.

Run from this directory: `uv sync --extra api --extra postgres --extra pytest`, then `uv run sentinel-rag-server --host 127.0.0.1 --port 9621`.

Configuration belongs in the ignored `.env` file, based on `.env.example`. The React frontend is maintained separately in `../frontend`; see the root README and deployment docs.
