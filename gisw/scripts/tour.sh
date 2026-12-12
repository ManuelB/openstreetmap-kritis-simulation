#!/bin/sh
# Starts the guided tour in the browser. Usage: scripts/tour.sh [browser] [de], for example scripts/tour.sh firefox
# With "de" the German tour opens: scripts/tour.sh xdg-open de
# Stop with Ctrl+C. Only this computer can reach the server.
set -eu
cd "$(dirname "$0")/.."
port=${PORT:-8790}
python3 -m http.server "$port" --bind 127.0.0.1 >/dev/null 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null' EXIT
trap 'exit 0' INT TERM
sleep 1
kill -0 "$server" 2>/dev/null || { echo "Port $port is in use. Choose another one: PORT=8123 scripts/tour.sh" >&2; exit 1; }
case "${2:-}" in de) page=de/ ;; "") page= ;; *) echo "Unknown language: $2" >&2; exit 1 ;; esac
url="http://127.0.0.1:$port/${page}index.html#tour"
echo "Tour: $url (stop with Ctrl+C)"
"${1:-xdg-open}" "$url" >/dev/null 2>&1 &
wait "$server"
