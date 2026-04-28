#!/usr/bin/env bash
# Run the full dev stack: Postgres in Docker, FastAPI + Vite locally.
# Ctrl-C stops backend + frontend; Postgres is left running (use `docker compose down` to stop it).

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "==> Starting Postgres (docker)"
docker compose up -d postgres

echo "==> Waiting for Postgres to be ready"
until docker compose exec -T postgres pg_isready -U econview -d econview > /dev/null 2>&1; do
  sleep 0.5
done

echo "==> Running database migrations"
(cd backend && uv run alembic upgrade head)

echo "==> Starting backend (http://localhost:8000) and frontend (http://localhost:5173)"

pids=()
cleanup() {
  echo
  echo "==> Shutting down backend + frontend"
  for pid in "${pids[@]}"; do
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  wait 2>/dev/null || true
}
trap cleanup INT TERM EXIT

(cd backend && uv run uvicorn app.main:app --reload --port 8000) &
pids+=($!)

(cd frontend && pnpm dev) &
pids+=($!)

wait
