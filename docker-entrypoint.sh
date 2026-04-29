#!/bin/sh
set -e

# При монтировании пустого тома на /app/public/uploads теряются файлы из образа — восстанавливаем seed из снимка.
if [ ! -d /app/public/uploads/seed ]; then
  mkdir -p /app/public/uploads
  if [ -d /opt/ordo-seed/public-uploads ]; then
    cp -a /opt/ordo-seed/public-uploads/. /app/public/uploads/
  fi
fi

exec "$@"
