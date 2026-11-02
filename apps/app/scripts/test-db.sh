#!/bin/sh
# Applies the migrations to a throwaway Postgres and runs the RLS and
# constraint tests. Needs Docker locally; CI uses a postgres service instead
# (set DATABASE_URL to skip Docker).
set -e
cd "$(dirname "$0")/.."
run() {
  psql "$1" -q -v ON_ERROR_STOP=1 -f supabase/tests/auth_stub.sql
  for f in supabase/migrations/*.sql; do psql "$1" -q -v ON_ERROR_STOP=1 -f "$f"; done
  psql "$1" -q -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
}
if [ -n "$DATABASE_URL" ]; then
  run "$DATABASE_URL"
  exit 0
fi
NAME=unikat-test-db
docker rm -f $NAME >/dev/null 2>&1 || true
docker run -d --name $NAME -e POSTGRES_PASSWORD=test -p 54329:5432 postgres:17 >/dev/null
trap 'docker rm -f $NAME >/dev/null' EXIT
until docker exec $NAME pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
sleep 1
docker cp supabase $NAME:/supabase
docker exec -w / $NAME sh -c '
  set -e
  U=postgresql://postgres:test@localhost:5432/postgres
  psql $U -q -v ON_ERROR_STOP=1 -f supabase/tests/auth_stub.sql
  for f in supabase/migrations/*.sql; do psql $U -q -v ON_ERROR_STOP=1 -f $f; done
  psql $U -q -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
'
