#!/bin/sh
# Builds the app and puts it online through the gh-pages branch.
# That branch only ever holds the latest build, so it is replaced each time.
set -e
cd "$(dirname "$0")/.."
if [ -n "$(git status --porcelain)" ]; then
  echo "Save (commit) your changes first." >&2
  exit 1
fi
url=$(git remote get-url origin)
version=$(git rev-parse --short HEAD)
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
npx --no-install vite build --outDir "$out" --emptyOutDir
touch "$out/.nojekyll"
name=$(git config user.name)
email=$(git config user.email)
git push origin main
cd "$out"
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -q -m "publish $version"
git -c credential.helper= -c credential.helper='!gh auth git-credential' push -q --force "$url" gh-pages
echo "Published $version"
