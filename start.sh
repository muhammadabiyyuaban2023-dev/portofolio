#!/usr/bin/env sh
cd "$(dirname "$0")" || exit 1
exec php -S "127.0.0.1:${PORT:-8000}" router.php
