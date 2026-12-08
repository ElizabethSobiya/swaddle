#!/bin/sh
# Container entrypoint for the Swaddle API.
#
# Set RUN_MIGRATIONS=1 on platforms without a separate pre-deploy hook so the
# container upgrades the schema before serving. Railway runs the migration as a
# preDeployCommand instead (see railway.json), so it leaves this at 0.
#
# Set SEED_DEMO_DATA=1 to populate the demo dataset on a database that has none
# yet; restarts then leave bookings and uploads alone. Use "force" to reset the
# demo tables on every start instead.
set -eu

if [ "${RUN_MIGRATIONS:-0}" = "1" ]; then
  echo "Running database migrations..."
  alembic -c alembic.ini upgrade head
fi

if [ "${SEED_DEMO_DATA:-0}" = "force" ]; then
  echo "Resetting demo data..."
  python scripts/seed.py
elif [ "${SEED_DEMO_DATA:-0}" = "1" ]; then
  products=$(python -c "
from app.database import SessionLocal
from app.models import Product

with SessionLocal() as session:
    print(session.query(Product).count())
")
  if [ "$products" = "0" ]; then
    echo "Database holds no products, seeding demo data..."
    python scripts/seed.py
  else
    echo "Database already holds $products products, skipping seed."
  fi
fi

exec uvicorn app.main:app \
  --host 0.0.0.0 \
  --port "${PORT:-8000}" \
  --workers "${WEB_CONCURRENCY:-2}" \
  --log-level "${LOG_LEVEL:-info}" \
  --proxy-headers \
  --forwarded-allow-ips "${FORWARDED_ALLOW_IPS:-*}"
