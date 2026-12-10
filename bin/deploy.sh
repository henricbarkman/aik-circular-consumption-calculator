#!/usr/bin/env bash
# Publish app/ to Cloudflare Pages with every local asset address stamped by a
# fingerprint of the files. The henricbarkman.se zone keeps .js and .css in
# browsers for four hours regardless of _headers, and HTML is always fresh, so
# without a new address a deploy runs new HTML against old cached scripts.
#
#   bin/deploy.sh                    production, ccc.henricbarkman.se
#   bin/deploy.sh --preview <name>   a preview at https://<name>.ccc-cqo.pages.dev
#
# Right after a deploy, Pages can serve an old copy of a file under its new
# address for a minute or so (2026-10-16), and the browser keeps that copy for
# four hours. Two guards: the page refetches its scripts and reloads if it fails
# to start (CCC_ASSETS in index.html, filled in here), and this script waits
# until every stamped file on the site is the new one before it says done.
set -euo pipefail

branch=main
base=https://ccc.henricbarkman.se
if [ "${1:-}" = "--preview" ]; then
  name="${2:-}"
  [[ "$name" =~ ^[a-z0-9][a-z0-9-]{0,27}$ ]] || { echo "deploy: a preview name is lowercase letters, digits and dashes, at most 28" >&2; exit 2; }
  [ "$name" != main ] || { echo "deploy: main is production, not a preview" >&2; exit 2; }
  branch="$name"
  base="https://$name.ccc-cqo.pages.dev"
elif [ -n "${1:-}" ]; then
  echo "usage: deploy.sh [--preview <name>]" >&2; exit 2
fi

root="$(cd "$(dirname "$0")/.." && pwd)"
env_file="${CCC_ENV:-$HOME/generalassistant/.env}"
out="$(mktemp -d)"
cp -r "$root/app/." "$out/"

v="$(cd "$root/app" && find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-10)"
grep -rlZ -- '?v=dev' "$out" | xargs -0 sed -i "s/?v=dev/?v=$v/g"

# The scripts and the stylesheet, for the page's own refetch and for the check
# below. vendor/ is left out: it loads only when a spreadsheet is read.
mapfile -t assets < <(cd "$out" && find . -path ./vendor -prune -o -type f \( -name '*.js' -o -name '*.css' \) -print | sed 's#^\./##' | sort)
[ "${#assets[@]}" -gt 0 ] || { echo "deploy: found no scripts to stamp in $out" >&2; exit 1; }
list="$(for a in "${assets[@]}"; do printf '"%s?v=%s",' "$a" "$v"; done)"
grep -q 'var CCC_ASSETS = \[\];' "$out/index.html" || { echo "deploy: index.html has no CCC_ASSETS list to fill in" >&2; exit 1; }
sed -i "s#var CCC_ASSETS = \[\];#var CCC_ASSETS = [${list%,}];#" "$out/index.html"

# Every local script, stylesheet and import must carry the stamp: any address
# ending in .js, .mjs or .css, quoted, in backticks or as a bare attribute, in
# the page or in any script or stylesheet outside vendor/, that does not carry
# this deploy's ?v=. External addresses (https://...) are left alone.
unstamped() {
  local files
  mapfile -t files < <(find "$out" -path "$out/vendor" -prune -o -type f \( -name '*.html' -o -name '*.js' -o -name '*.mjs' -o -name '*.css' \) -print)
  {
    grep -noE "[\"'\`][^\"'\` ]+\.(js|mjs|css)(\?[^\"'\` ]*)?[\"'\`]" "${files[@]}" | grep -v -- "?v=$v[\"'\`]"
    grep -noE "(src|href)=[^\"'\` >]+\.(js|mjs|css)[^\"'\` >]*" "${files[@]}" | grep -v -- "?v=$v"
    grep -noE "url\([^)\"'\` ]+\.(js|mjs|css)[^)]*\)" "${files[@]}" | grep -v -- "?v=$v"
  } | grep -vE "https?://" || true
}
if grep -rn -- '?v=dev' "$out" || [ -n "$(unstamped)" ]; then
  unstamped
  echo "deploy: an asset address is not stamped, see above" >&2
  exit 1
fi

if [ -n "${CCC_DRY_RUN:-}" ]; then echo "deploy: dry run, built $out with v=$v"; exit 0; fi

cd /tmp # wrangler writes wrangler.jsonc into its working directory
set -a; . "$env_file"; set +a
CLOUDFLARE_API_TOKEN="$CLOUDFLARE_PAGES_TOKEN" npx wrangler pages deploy "$out" --project-name ccc --branch "$branch"

# Wait until the site serves this deploy: the page names this stamp, and every
# stamped file has the content just uploaded. Five minutes at most.
fresh() {
  curl -fsS --max-time 20 "$base/?deploycheck=$v" | grep -q "app.js?v=$v" || { echo "deploy: waiting for the page" >&2; return 1; }
  local a
  for a in "${assets[@]}"; do
    [ "$(curl -fsS --max-time 20 "$base/$a?v=$v" | sha256sum | cut -c1-64)" = "$(sha256sum < "$out/$a" | cut -c1-64)" ] || { echo "deploy: waiting for $a" >&2; return 1; }
  done
}
for _ in $(seq 1 30); do
  if fresh; then echo "deploy: stamped v=$v, live at $base"; exit 0; fi
  sleep 10
done
echo "deploy: v=$v uploaded, but $base still serves an older file after five minutes" >&2
exit 1
