#!/bin/sh
# Container start: apply migrations, seed demo data on an empty database, serve.
set -e

echo "[entrypoint] applying migrations"
alembic -c alembic.ini upgrade head

if [ "$FORCE_RESEED" = "true" ]; then
	echo "[entrypoint] FORCE_RESEED=true, resetting demo data"
	python scripts/seed.py
else
	products=$(python -c "
from app.database import SessionLocal
from app.models import Product

with SessionLocal() as session:
    print(session.query(Product).count())
")
	if [ "$products" = "0" ]; then
		echo "[entrypoint] empty database, seeding demo data"
		python scripts/seed.py
	else
		echo "[entrypoint] $products products already present, skipping seed"
	fi
fi

exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8001}"
