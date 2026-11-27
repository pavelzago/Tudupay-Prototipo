#!/usr/bin/env bash
# Descarga assets de Figma MCP: scripts/dl.sh <assetPathPrefix> destino=hash.ext ...
# Ejemplo: scripts/dl.sh https://www.figma.com/api/mcp/asset/xxxx icons/close.svg=c43fc.svg
set -u
prefix="$1"; shift
cd "$(dirname "$0")/../src/assets"
for pair in "$@"; do
  dest="${pair%%=*}"; src="${pair#*=}"
  mkdir -p "$(dirname "$dest")"
  if curl -sSfL --retry 3 -o "$dest" "$prefix/$src"; then
    printf '%-38s %6s  %s\n' "$dest" "$(wc -c <"$dest")" "$(grep -oE '(fill|stroke)="#[^"]*"' "$dest" 2>/dev/null | sort -u | tr '\n' ' ')"
  else
    echo "FAIL $dest"
  fi
done
