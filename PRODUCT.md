# Sentinel RAG Ops — product context

This is a preliminary, source-informed design brief for Impeccable initialization. Confirm the inferred audience and priorities with the maintainer before a redesign.

## Purpose

Help users upload documents, understand indexing/processing status, retrieve grounded answers, inspect citations and explore relationships in the knowledge graph. The application is a working RAG operations console, not a marketing website.

## Audience

Proposed audience: AI engineers, document researchers, technical operators and portfolio reviewers evaluating a working RAG system. Confirm the primary audience with the maintainer. Prefer understandable workflows for new users without hiding expert retrieval controls.

## Main workflows

- Authenticate with the existing API-key or account flow.
- Upload documents and monitor indexing, processing, recovery and errors.
- Ask questions with the existing retrieval modes and inspect source references.
- Explore graph nodes, relationships and filters.
- Access operational settings, health and existing management actions.

## Design intent

Build a distinctive, restrained enterprise document-intelligence interface. Make hierarchy, source provenance, processing states and important actions easy to understand. Preserve both light and dark themes, use accessible interaction states and avoid decorative dashboards that obscure actual work. A final visual direction should be selected after critique, rather than assumed here.

## Constraints

- Independent React/Vite frontend under `frontend/`; Bun is the sole frontend package manager.
- FastAPI and RAG engine under `backend/`; deployed separately on Render.
- Frontend deployed on Vercel; existing Supabase PostgreSQL and private object storage must remain intact.
- Retain API contracts, authentication, storage isolation, data and all existing features and test coverage.
- No service credentials or private RAG state in browser code; only public client configuration belongs in `frontend/database/`.
- Changes should be incremental, responsive and keyboard accessible, with meaningful loading, empty, failure and success states.
- Do not deploy to production until the build, regression checks and an authenticated upload/query flow pass.

## First critique targets

1. Navigation and layout: review fixed header side widths and tab behavior on small screens.
2. Login: align hard-coded gradient/card styling with shared theme tokens and review focus/error states.
3. Document management: clarify upload, pipeline status, retry and destructive operations.
4. Retrieval: make query mode and grounded references understandable without overwhelming the user.
5. Knowledge graph: prioritize readable labels, selection, filtering and recovery from empty results.

These are review hypotheses from source inspection, not findings from the installed Impeccable detector or a rendered browser audit.
