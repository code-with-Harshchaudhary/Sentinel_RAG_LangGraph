# Sentinel RAG Ops

**A full-stack document intelligence platform for uploading, indexing, searching, and exploring your documents with AI.**

## 🌐 Live Website

### [https://sentry-rag.vercel.app/]

> **Try the live application:** upload documents, ask questions, explore knowledge graphs, and manage document-processing workflows from one interface.

---

## Overview

Sentinel RAG Ops is a document intelligence and retrieval operations platform created by **Harsh Singh**. It parses uploaded documents, builds vector and knowledge-graph indexes, and provides powerful search, graph exploration, and operational controls through a FastAPI backend and React console.

## Key Features

- Gemini-powered text generation and embeddings using one `GEMINI_API_KEY`
- Document upload, scanning, status tracking, retry, and deletion workflows
- Support for PDF, DOCX, PPTX, XLSX, Markdown, text, and other common formats
- Vector retrieval and graph-based retrieval
- Local, global, hybrid, naive, and mix query modes
- Interactive knowledge-graph exploration
- API-key protection for public deployments
- Local file storage for development
- Supabase PostgreSQL for RAG state and private Supabase Storage for source documents
- Deployment configuration for a Vercel frontend and Render backend

## Architecture

```text
Browser
  |-- Local: React development server (5173) -> FastAPI (9621)
  `-- Cloud: Vercel -> Render FastAPI -> Gemini
                                      |-> Supabase PostgreSQL
                                      `-> Private Supabase Storage
```

For a detailed explanation of the request and storage flow, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Run Locally

### Prerequisites

- Python 3.12
- [uv](https://docs.astral.sh/uv/)
- Node.js LTS (Bun is the frontend package manager)
- A Gemini API key

### Quick Start on Windows

From the repository root, run:

```powershell
.\start-sentinel.cmd
```

The launcher starts the independent Vite frontend and FastAPI backend in separate terminals.

Open **[http://localhost:5173](http://localhost:5173)** in your browser. Press `Ctrl+C` in the terminal to stop the application.

### Manual Development Mode

In PowerShell, from the repository root:

```powershell
Set-Location backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
uv sync --extra api --extra postgres --extra pytest
uv run sentinel-rag-server --host 127.0.0.1 --port 9621
```

Add your Gemini API key to `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Keep the backend terminal open. In a second terminal from the repository root, run:

```powershell
Set-Location frontend
npx --yes bun@1 install --frozen-lockfile
npx --yes bun@1 run dev
```

Open **[http://localhost:5173](http://localhost:5173)**.

Local development enters guest mode automatically when `AUTH_ACCOUNTS` is not configured. A deployed API-key-protected backend uses the `LIGHTRAG_API_KEY` configured on Render.

## Run with Docker

After creating your `backend/.env` file, run:

```powershell
docker compose up --build -d
docker compose logs -f sentinel-rag-ops
```

The container exposes the API at **[http://localhost:9621/health](http://localhost:9621/health)**. Run the frontend separately as above. To stop the backend, run:

```powershell
docker compose down
```

## Deployment

The recommended portfolio deployment uses:

| Service | Purpose |
| --- | --- |
| **Vercel** | Hosts the static React console |
| **Render** | Runs the Dockerized FastAPI API and processing worker |
| **Supabase** | Provides PostgreSQL with pgvector and private document storage |

Follow [docs/VERCEL_SUPABASE_DEPLOYMENT.md](docs/VERCEL_SUPABASE_DEPLOYMENT.md) for the complete deployment guide.

The repository includes the required deployment templates:

- `render.yaml`
- `frontend/vercel.json`
- `backend/.env.supabase.example`
- `frontend/database/migrations/001_bootstrap.sql`

> [!NOTE]
> Free Render services sleep when idle and have limited memory. Cold starts and large-document processing may be slow. The free setup is suitable for a portfolio or small demonstration; production traffic should use a paid service.

## Configuration and Security

- `backend/.env.example` is the safe local configuration template.
- `backend/.env.supabase.example` documents cloud-only values.
- `backend/.env` is ignored by Git and must never be committed.
- Keep `SUPABASE_SERVICE_ROLE_KEY`, database credentials, and `GEMINI_API_KEY` on the backend only.
- Set `VITE_BACKEND_URL` in Vercel; optional Supabase browser values must be publishable/anon credentials only.
- Every `VITE_*` value is visible to users in the browser.

The internal `lightrag` Python namespace and `LIGHTRAG_*` environment variables are retained for compatibility with the underlying engine. Required upstream copyright and dependency notices are available in [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Quality Checks

Run the backend checks from the repository root:

```powershell
Set-Location backend
uv run ruff check lightrag tests
uv run pytest tests/api tests/llm/gemini_impl tests/kg/postgres_impl tests/workspace -m offline --tb=short `
  --ignore=tests/api/config/test_api_config_lollms_host.py `
  --ignore=tests/api/config/test_embedding_dimension_guard.py `
  --ignore=tests/api/config/test_ollama_embedding_dimension.py `
  --ignore=tests/api/config/test_ollama_think_startup_validation.py
```

Run the frontend checks from the repository root:

```powershell
Set-Location frontend
bun run lint
bun run test
bun run build
```

## Repository Structure

| Path | Purpose |
| --- | --- |
| `backend/lightrag/` | FastAPI service, RAG engine, parsers, providers, and storage adapters |
| `frontend/` | React/Vite operations console |
| `backend/tests/` | Backend regression coverage (frontend tests are colocated in frontend/src) |
| `frontend/database/` | Supabase database and bucket bootstrap SQL |
| `docs/` | Architecture and deployment guides |
| `Dockerfile`, `render.yaml` | Backend-only image and Render blueprint |

## Maintainer

**Harsh Singh** — AI Engineer / Software Developer

- GitHub: [code-with-Harshchaudhary](https://github.com/code-with-Harshchaudhary)
- LinkedIn: **[Add your LinkedIn URL]**
- Email: **[Add your email address]**

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details.

