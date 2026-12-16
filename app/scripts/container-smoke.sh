#!/usr/bin/env bash
# Disposable Docker-only QA. No host ports, no cloud credentials, no real data.
set -euo pipefail
image="${1:?Usage: container-smoke.sh novia-pilot:p3.5-COMMIT}"
qa_name="novia-image-qa-$$"
qa_db="$qa_name-db"
qa_app="$qa_name-app"
cleanup() {
  docker rm -f "$qa_app" "$qa_db" >/dev/null 2>&1 || true
  docker network rm "$qa_name" >/dev/null 2>&1 || true
}
trap cleanup EXIT
docker network create --internal "$qa_name" >/dev/null
docker run -d --name "$qa_db" --network "$qa_name" --network-alias postgres \
  -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=novia postgres:16-alpine >/dev/null
for ((i=0;i<60;i++)); do
  if docker exec "$qa_db" pg_isready -U postgres -d novia >/dev/null 2>&1; then break; fi
  sleep 1
done
docker exec "$qa_db" pg_isready -U postgres -d novia
# The owner URL is used only by this short-lived migration container.
docker run --rm --network "$qa_name" \
  -e DATABASE_URL=postgres://postgres@postgres/novia \
  -e MIGRATION_DATABASE_URL=postgres://postgres@postgres/novia \
  -e NOVIA_ORIGIN=http://localhost:8080 "$image" node dist-server/cli.js migrate
docker run --rm --network "$qa_name" \
  -e DATABASE_URL=postgres://postgres@postgres/novia \
  -e MIGRATION_DATABASE_URL=postgres://postgres@postgres/novia \
  -e NOVIA_ORIGIN=http://localhost:8080 "$image" node dist-server/cli.js migrate
docker exec "$qa_db" psql -U postgres -d novia -v ON_ERROR_STOP=1 \
  -c 'create role novia_app_login login; grant novia_app to novia_app_login;'
docker run -d --name "$qa_app" --network "$qa_name" \
  -e DATABASE_URL=postgres://novia_app_login@postgres/novia \
  -e NOVIA_ORIGIN=http://localhost:8080 "$image" >/dev/null
for ((i=0;i<30;i++)); do
  if docker exec "$qa_app" node -e "fetch('http://localhost:8080/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))" >/dev/null 2>&1; then break; fi
  sleep 1
done
docker exec "$qa_app" node --input-type=module -e '
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
assert.notEqual(process.getuid(),0);
assert.equal(process.env.MIGRATION_DATABASE_URL,undefined);
assert.equal(existsSync(".env"),false);
assert.equal(existsSync("node_modules/typescript"),false);
assert.deepEqual(await (await fetch("http://localhost:8080/api/health")).json(),{ok:true});
assert.equal((await fetch("http://localhost:8080/api/me")).status,401);
assert.match(await (await fetch("http://localhost:8080/")).text(),/<html/);
console.log("PASS image: non-root, production dependencies, health, static UI, unauthenticated access refused");
'
docker logs "$qa_app" 2>&1 | grep -F '"msg":"scheduler","status":"ok"'
docker exec "$qa_db" psql -U postgres -d novia -At -c 'select version from novia_schema_migrations order by version;'
printf 'PASS disposable image smoke test\n'
