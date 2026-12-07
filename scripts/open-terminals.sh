#!/bin/bash
# Opens a new terminal window with one tab per service, each running in dev mode.
#
#   ./scripts/open-terminals.sh                  # all 5 services
#   ./scripts/open-terminals.sh backend          # user-service, web-api, dashboard-api
#   ./scripts/open-terminals.sh frontend         # user-web, dashboard-web
#   ./scripts/open-terminals.sh web-api user-web # any services by name
#
# Uses iTerm2 (one window, a tab per service) when it is installed,
# otherwise the macOS Terminal app (a window per service).
# Set DRY_RUN=1 to print the commands without opening anything.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

BACKEND=(user-service web-api dashboard-api)
FRONTEND=(user-web dashboard-web)

dev_command() {
  case "$1" in
    user-service | web-api | dashboard-api) echo "npm run start:dev" ;;
    user-web | dashboard-web) echo "npm run dev" ;;
    *) return 1 ;;
  esac
}

# ---- pick services from the arguments (keeps user-service first) ----
selected=()
if [[ $# -eq 0 ]]; then set -- all; fi
for arg in "$@"; do
  case "$arg" in
    all) selected+=("${BACKEND[@]}" "${FRONTEND[@]}") ;;
    backend) selected+=("${BACKEND[@]}") ;;
    frontend) selected+=("${FRONTEND[@]}") ;;
    -h | --help)
      sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      if ! dev_command "$arg" >/dev/null; then
        echo "Unknown service: $arg" >&2
        echo "Use: all, backend, frontend, ${BACKEND[*]} ${FRONTEND[*]}" >&2
        exit 1
      fi
      selected+=("$arg")
      ;;
  esac
done

# drop duplicates, keep order
services=()
for s in "${selected[@]}"; do
  [[ " ${services[*]-} " == *" $s "* ]] || services+=("$s")
done

# ---- warn about first-time setup ----
for s in "${services[@]}"; do
  if [[ ! -d "$ROOT/$s/node_modules" ]]; then
    echo "Note: $s has no node_modules yet. Run 'npm run install:all' first." >&2
  fi
done

# AppleScript string literal: escape backslashes and double quotes
as_string() { local s=${1//\\/\\\\}; echo "\"${s//\"/\\\"}\""; }

command_for() {
  printf "cd %q && %s" "$ROOT/$1" "$(dev_command "$1")"
}

if [[ "${DRY_RUN:-}" == 1 ]]; then
  for s in "${services[@]}"; do echo "[$s] $(command_for "$s")"; done
  exit 0
fi

if [[ -d "/Applications/iTerm.app" ]]; then
  script='tell application "iTerm"
  activate
  set newWindow to (create window with default profile)'
  first=1
  for s in "${services[@]}"; do
    cmd=$(as_string "$(command_for "$s")")
    name=$(as_string "$s")
    if [[ $first == 1 ]]; then
      script+="
  tell current session of newWindow
    set name to $name
    write text $cmd
  end tell"
      first=0
    else
      script+="
  tell newWindow
    set newTab to (create tab with default profile)
    tell current session of newTab
      set name to $name
      write text $cmd
    end tell
  end tell"
    fi
  done
  script+="
end tell"
else
  # Terminal.app: one window per service (its scripting can't open tabs directly)
  script='tell application "Terminal"
  activate'
  for s in "${services[@]}"; do
    script+="
  do script $(as_string "$(command_for "$s")")"
  done
  script+="
end tell"
fi

osascript -e "$script" >/dev/null
echo "Opened ${#services[@]} terminal tab(s): ${services[*]}"
