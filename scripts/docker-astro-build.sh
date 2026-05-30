#!/bin/bash
set -o pipefail

echo "Starting Astro build for Docker..."
echo "NODE_ENV=${NODE_ENV:-}"
echo "ASTRO_DOCKER=${ASTRO_DOCKER:-}"
echo "DOCKER_BUILD=${DOCKER_BUILD:-}"
echo "NODE_OPTIONS=${NODE_OPTIONS:-}"

npm run build 2>&1 | tee /tmp/astro-build.log
status=${PIPESTATUS[0]}

if [ "$status" -ne 0 ]; then
  echo ""
  echo "======== astro/npm build FAILED - last 200 lines ========"
  tail -n 200 /tmp/astro-build.log 2>/dev/null || true
  exit "$status"
fi
