#!/bin/sh
set -eu

# Том на /app/public/uploads при первом запуске пустой — копируем файлы из снимка образа (иначе пропадут upload'ы из сборки).
if [ ! -d /app/public/uploads/seed ]; then
  mkdir -p /app/public/uploads
  if [ -d /opt/ordo-seed/public-uploads ]; then
    cp -a /opt/ordo-seed/public-uploads/. /app/public/uploads/
  fi
fi

exec "$@"
