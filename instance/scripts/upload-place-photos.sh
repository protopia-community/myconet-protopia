#!/usr/bin/env bash
# Upload Protopia's place photos (instance/places-photos/*.jpg) to the public `branding` bucket,
# under the same file names, replacing any existing copy. Run it before
# instance/migrations/20261212000000_protopia_places_from_brain.sql, whose photo_url values point there.
#
#   SUPABASE_SERVICE_ROLE_KEY=… instance/scripts/upload-place-photos.sh        # upload
#   instance/scripts/upload-place-photos.sh --check                             # only check the public URLs
#
# The service-role key comes from Bitwarden (never commit it, never paste it in a file).
set -euo pipefail
cd "$(dirname "$0")/.."
URL=$(grep -oE '"url": *"https://[a-z0-9]+\.supabase\.co"' config.jsonc | head -1 | grep -oE 'https://[^"]+')
[ -n "$URL" ] || { echo "No supabase.url in instance/config.jsonc" >&2; exit 1; }

for f in places-photos/*.jpg; do
  name=$(basename "$f")
  public="$URL/storage/v1/object/public/branding/$name"
  if [ "${1:-}" != "--check" ]; then
    : "${SUPABASE_SERVICE_ROLE_KEY:?Set SUPABASE_SERVICE_ROLE_KEY (from Bitwarden) first}"
    code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$URL/storage/v1/object/branding/$name" \
      -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
      -H "Content-Type: image/jpeg" -H "x-upsert: true" -H "Cache-Control: max-age=3600" \
      --data-binary "@$f")
    echo "upload $name → $code"
  fi
  echo "check  $name → $(curl -s -o /dev/null -w '%{http_code}' "$public")"
done
