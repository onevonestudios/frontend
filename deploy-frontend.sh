#!/usr/bin/env bash
set -e

# Deploy frontend only - run after git pull on EC2
# Usage: ./deploy-frontend.sh [--pull]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [ "${1:-}" = "--pull" ]; then
  echo ">>> Pulling latest changes..."
  git pull
fi

# Load frontend env for build args (NEXT_PUBLIC_*)
if [ -f ./frontend/.env.production ]; then
  set -a
  source ./frontend/.env.production
  set +a
fi

echo ">>> Deploying frontend..."
docker compose build --no-cache frontend
docker compose up -d frontend

echo ""
echo ">>> Frontend deploy complete."
docker compose ps frontend
