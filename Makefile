SHELL := /bin/bash

.PHONY: help install frontend build dev test test-backend test-frontend lint clean

help:
	@echo "Sentinel RAG Ops"
	@echo "  make install        Install backend and frontend dependencies"
	@echo "  make build          Build the production WebUI"
	@echo "  make dev            Start the API server"
	@echo "  make test           Run backend and frontend tests"
	@echo "  make lint           Run Python and frontend linters"
	@echo "  make clean          Remove generated build and cache output"

install:
	cd backend && uv sync --extra api --extra postgres --extra pytest
	cd frontend && bun install --frozen-lockfile

frontend:
	cd frontend && bun install --frozen-lockfile

build:
	cd frontend && bun run build

dev:
	cd backend && uv run sentinel-rag-server

test: test-backend test-frontend

test-backend:
	cd backend && uv run --no-sync pytest tests/api tests/llm/gemini_impl tests/kg/postgres_impl tests/workspace -m offline --tb=short \
		--ignore=tests/api/config/test_api_config_lollms_host.py \
		--ignore=tests/api/config/test_embedding_dimension_guard.py \
		--ignore=tests/api/config/test_ollama_embedding_dimension.py \
		--ignore=tests/api/config/test_ollama_think_startup_validation.py

test-frontend:
	cd frontend && bun run test

lint:
	cd backend && uv run ruff check lightrag tests
	cd frontend && bun run lint

clean:
	rm -rf backend/build backend/dist backend/.pytest_cache backend/.ruff_cache backend/lightrag/api/webui frontend/dist
