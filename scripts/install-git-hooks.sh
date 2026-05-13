#!/usr/bin/env bash
# Install local Git hooks that block .env files from being committed.
# Run once after cloning:  bash scripts/install-git-hooks.sh
set -euo pipefail

REPO_ROOT="$(git rev-parse --show-toplevel)"
HOOK_DIR="$REPO_ROOT/.git/hooks"
HOOK_FILE="$HOOK_DIR/pre-commit"

mkdir -p "$HOOK_DIR"

cat > "$HOOK_FILE" <<'HOOK'
#!/usr/bin/env bash
# Pre-commit: block any .env or .env.* file from being committed.
set -euo pipefail

STAGED=$(git diff --cached --name-only --diff-filter=ACM \
  | grep -E '(^|/)\.env($|\..+$)|(^|/)[^/]+\.env$' || true)

if [ -n "$STAGED" ]; then
  echo ""
  echo "❌ Commit blocked — environment files detected:"
  echo "$STAGED" | sed 's/^/   - /'
  echo ""
  echo "Environment files must NEVER be committed."
  echo "Unstage with:"
  echo "   git reset HEAD <file>"
  echo "Or remove from tracking:"
  echo "   git rm --cached <file>"
  echo ""
  exit 1
fi
HOOK

chmod +x "$HOOK_FILE"
echo "✅ Installed pre-commit hook at $HOOK_FILE"
echo "   It will block any .env or .env.* from being committed."
