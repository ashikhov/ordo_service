#!/bin/sh
set -eu

# Том с uploads при первом запуске пустой — копируем файлы из снимка образа (иначе пропадут upload'ы из сборки).
UPLOADS_DIR="${UPLOADS_DIR:-/app/public/uploads}"

if [ ! -d "$UPLOADS_DIR/seed" ]; then
  mkdir -p "$UPLOADS_DIR"
  if [ -d /opt/ordo-seed/public-uploads ]; then
    cp -a /opt/ordo-seed/public-uploads/. "$UPLOADS_DIR/"
  fi
fi

exec "$@"
