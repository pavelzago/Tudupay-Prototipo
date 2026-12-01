#!/bin/sh
# Publica dist/ en la rama gh-pages (GitHub Pages). Uso: npm run deploy
set -e
REMOTE=$(git remote get-url origin)
cd dist
touch .nojekyll
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C .. config user.name)" -c user.email="$(git -C .. config user.email)" commit -qm "Publicar prototipo"
git push -f "$REMOTE" gh-pages
rm -rf .git
