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
trap 'rm -f "$TMP_STEP_LOG"' EXIT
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

BUILD_OK=1
run_check "[1/6] Typecheck (tsc --noEmit)" pm_exec tsc --noEmit || true
run_check "[2/6] Lint (eslint)" pm_run lint || true
run_check "[3/6] Unit tests" pm_run test:unit || true
if ! run_check "[4/6] Production build" pm_run build; then
  BUILD_OK=0
fi

if [ "$BUILD_OK" -eq 1 ]; then
  run_check "[5/6] Gated asset clearance check" pm_run test:gated || true
  run_check "[6/6] E2E & Hydration suite (includes hydration.spec.ts + smoke.spec.ts)" pm_run test:e2e || true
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
