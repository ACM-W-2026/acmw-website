#!/usr/bin/env bash
set -uo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"
export PATH="$HOME/.npm-global/bin:$PATH"

CHECK_ONLY=0
if [ "${1:-}" = "--check-only" ]; then
  CHECK_ONLY=1
fi

ERROR_LOG="startup-errors.txt"
TMP_STEP_LOG="$(mktemp)"
RESTORE_NEXT_ENV=0
cleanup() {
  if [ "$RESTORE_NEXT_ENV" -eq 1 ] && [ -f "next-env.d.ts.ci-check-bak" ]; then
    mv "next-env.d.ts.ci-check-bak" "next-env.d.ts"
  fi
  rm -f "$TMP_STEP_LOG"
}
trap cleanup EXIT
rm -f "$ERROR_LOG"

# Package manager selection:
# 1. Explicit PACKAGE_MANAGER=npm|pnpm
# 2. Existing local pnpm install (node_modules/.pnpm + pnpm available)
# 3. Default to npm (canonical for CI and fresh clones)
PM="${PACKAGE_MANAGER:-}"
if [ -n "$PM" ]; then
  case "$PM" in
    npm|pnpm) ;;
    *)
      echo "Error: Unsupported PACKAGE_MANAGER='$PM'. Use 'npm' or 'pnpm'." | tee "$ERROR_LOG" >&2
      exit 1
      ;;
  esac
elif [ -d node_modules/.pnpm ] && command -v pnpm >/dev/null 2>&1; then
  PM="pnpm"
else
  PM="npm"
fi

if ! command -v "$PM" >/dev/null 2>&1; then
  {
    echo "Error: '$PM' is not installed or not in PATH."
    if [ "$PM" = "npm" ]; then
      echo "Install Node.js (>= 20.9, recommended 26 LTS) with npm, then run: npm ci"
    else
      echo "Install pnpm or run with PACKAGE_MANAGER=npm (canonical): npm ci"
    fi
  } | tee "$ERROR_LOG" >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  {
    echo "Error: node_modules directory is missing."
    if [ "$PM" = "pnpm" ]; then
      echo "Run 'pnpm install --frozen-lockfile' (or 'npm ci' with PACKAGE_MANAGER=npm) before starting."
    else
      echo "Run 'npm ci' to install locked dependencies before starting."
    fi
  } | tee "$ERROR_LOG" >&2
  exit 1
fi

pm_run() {
  "$PM" run "$@"
}

pm_exec() {
  if [ "$PM" = "pnpm" ]; then
    pnpm exec "$@"
  else
    npx "$@"
  fi
}

echo "==> Using package manager: $PM"

SERVER_PORT="${PORT:-3000}"
if [ "$CHECK_ONLY" -eq 0 ] && command -v node >/dev/null 2>&1; then
  if ! node -e '
    const net = require("net");
    const port = Number(process.argv[1]);
    const srv = net.createServer();
    srv.once("error", () => process.exit(1));
    srv.once("listening", () => srv.close(() => process.exit(0)));
    srv.listen(port);
  ' "$SERVER_PORT"; then
    {
      echo "Error: Port $SERVER_PORT is already in use."
      echo "Stop the existing server on port $SERVER_PORT or run with a different port: PORT=$((SERVER_PORT + 1)) ./start.sh"
    } | tee "$ERROR_LOG" >&2
    exit 1
  fi
fi

FAILED_STEPS=()

run_check() {
  local label="$1"
  shift
  echo "==> $label..."
  if "$@" 2>&1 | tee "$TMP_STEP_LOG"; then
    return 0
  else
    local status=$?
    FAILED_STEPS+=("$label (exit $status)")
    {
      echo "========================================"
      echo "FAILED: $label (exit code $status)"
      echo "========================================"
      cat "$TMP_STEP_LOG"
      echo ""
    } >> "$ERROR_LOG"
    return "$status"
  fi
}

run_fresh_clone_typecheck() {
  if [ -f "next-env.d.ts" ]; then
    mv "next-env.d.ts" "next-env.d.ts.ci-check-bak"
    RESTORE_NEXT_ENV=1
  fi
  pm_exec tsc --noEmit
  local status=$?
  if [ "$RESTORE_NEXT_ENV" -eq 1 ] && [ -f "next-env.d.ts.ci-check-bak" ]; then
    mv "next-env.d.ts.ci-check-bak" "next-env.d.ts"
    RESTORE_NEXT_ENV=0
  fi
  return "$status"
}

BUILD_OK=1
run_check "[1/6] Lint (eslint)" pm_run lint || true
run_check "[2/6] Typecheck (tsc --noEmit, fresh-clone CI parity)" run_fresh_clone_typecheck || true
run_check "[3/6] Unit tests" pm_run test:unit || true
if ! run_check "[4/6] Production build" pm_run build; then
  BUILD_OK=0
fi

run_isolated_e2e() {
  if [ -z "${PLAYWRIGHT_BASE_URL:-}" ] && [ -z "${PLAYWRIGHT_PORT:-}" ] && command -v node >/dev/null 2>&1; then
    local free_port
    free_port="$(node -e '
      const net = require("net");
      const srv = net.createServer();
      srv.listen(0, "127.0.0.1", () => {
        console.log(srv.address().port);
        srv.close();
      });
    ')"
    PLAYWRIGHT_PORT="$free_port" pm_run test:e2e
  else
    pm_run test:e2e
  fi
}

if [ "$BUILD_OK" -eq 1 ]; then
  run_check "[5/6] Gated asset clearance check" pm_run test:gated || true
  run_check "[6/6] E2E & Hydration suite (includes exhibit.spec.ts + hydration.spec.ts + smoke.spec.ts)" run_isolated_e2e || true
else
  FAILED_STEPS+=("[5/6] Gated asset clearance check (skipped: build failed)" "[6/6] E2E & Hydration suite (skipped: build failed)")
  {
    echo "========================================"
    echo "SKIPPED: [5/6] Gated asset clearance check & [6/6] E2E suite (Production build failed)"
    echo "========================================"
    echo ""
  } >> "$ERROR_LOG"
fi

if [ "${#FAILED_STEPS[@]}" -gt 0 ]; then
  {
    echo "========================================"
    echo "SUMMARY: Startup blocked (${#FAILED_STEPS[@]} failed stage(s))"
    printf '  - %s\n' "${FAILED_STEPS[@]}"
  } >> "$ERROR_LOG"
  echo "" >&2
  echo "ERROR: Startup prevented. Failing stage(s):" >&2
  printf '  - %s\n' "${FAILED_STEPS[@]}" >&2
  echo "All errors compiled into: $(pwd)/$ERROR_LOG" >&2
  exit 1
fi

if [ "$CHECK_ONLY" -eq 1 ]; then
  echo "==> All checks passed (--check-only mode, skipping server start)."
  exit 0
fi

echo "==> All checks passed. Starting Next.js server with $PM..."
exec "$PM" run start
