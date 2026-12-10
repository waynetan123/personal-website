#!/usr/bin/env bash
# Named git worktrees, each with its own Astro dev server port. Adapted from SSIP_v3's scripts/worktree.sh,
# without its Docker Compose stack and database copy.
#
#   scripts/worktree.sh new <name> [--from <ref>] [--clean]
#       Creates branch <name> (or checks it out if it exists) in ../personal-website-worktrees/<name>, and gives
#       it a dev server port of its own. Without --from, the worktree starts at HEAD and gets your uncommitted
#       changes too (--clean skips them). node_modules is cloned from the main worktree, so no npm install.
#       When it's ready, the worktree opens in a new VS Code window.
#   scripts/worktree.sh rm <name> [--force]
#       Closes the worktree's VS Code window, then deletes the worktree, and the branch if it's merged.
#       --force also throws away uncommitted changes in the worktree.
#       SITE_WT_VSCODE=0 skips opening and closing VS Code windows.
#   scripts/worktree.sh ls
#
# Inside a worktree, run the dev server on its port: npm run dev -- --port "$(cat .worktree-port)"
set -euo pipefail

MAIN="$(git -C "$(dirname "$0")" worktree list --porcelain | awk 'NR==1 {print $2}')"
WT_ROOT="${SITE_WORKTREE_ROOT:-$(dirname "$MAIN")/$(basename "$MAIN")-worktrees}"
PORT_FILE=.worktree-port

die() { echo "error: $*" >&2; exit 1; }

# Folder names: lowercase [a-z0-9-].
slug() {
  printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | tr -c 'a-z0-9' '-' | sed -E 's/-+/-/g; s/^-|-$//g'
}

port_free() { ! lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; }

# Slot n gets port 4321+n (4321 is Astro's default, left for the main worktree). Skip slots another worktree
# has claimed (even if its dev server is stopped) or whose port is taken.
pick_port() {
  local n claimed
  claimed="$(cat "$WT_ROOT"/*/"$PORT_FILE" 2>/dev/null || true)"
  for n in $(seq 1 99); do
    grep -qx "$((4321 + n))" <<<"$claimed" && continue
    port_free $((4321 + n)) && { echo $((4321 + n)); return; }
  done
  die "no free port"
}

# Opens the worktree in a new VS Code window. SITE_WT_VSCODE=0 turns this (and the close on rm) off.
# --disable-workspace-trust (left out of `code --help`) applies to this window only, so it opens trusted instead of
# in Restricted Mode. VS Code doesn't keep the flag: after a VS Code restart, a restored window asks again.
open_vscode() {
  [ "${SITE_WT_VSCODE:-1}" != 0 ] || return 0
  if command -v code >/dev/null 2>&1; then
    echo "→ opening $1 in a new VS Code window"
    code --new-window --disable-workspace-trust "$1" || echo "  couldn't open VS Code" >&2
  else
    echo "→ no \`code\` command, so no VS Code window (VS Code: Shell Command: Install 'code' command in PATH)"
  fi
}

# Closes the VS Code windows that have folder $1 open. VS Code has no command for this, so System Events clicks
# each window's close button. A window's title has the folder name between " — " separators (VS Code's default
# window.title), so this matches it whole: "perf-db" doesn't close "perf-db-deadlock". The first run asks for
# permission to control System Events, and the terminal needs Accessibility access (System Settings → Privacy &
# Security). A window with unsaved files stays open on VS Code's save prompt.
close_vscode() {
  local closed
  [ "${SITE_WT_VSCODE:-1}" != 0 ] || return 0
  closed="$(osascript - "$1" 2>&1 <<'EOF'
on run argv
  set folderName to item 1 of argv
  set sep to " " & (character id 8212) & " "
  set closed to 0
  tell application "System Events"
    repeat with p in (every process whose bundle identifier is "com.microsoft.VSCode")
      -- Back to front: closing window i renumbers only the windows after it.
      repeat with i from (count of windows of p) to 1 by -1
        set w to window i of p
        set t to name of w
        if t is missing value then set t to ""
        if t is folderName or t starts with (folderName & sep) or t ends with (sep & folderName) or t contains (sep & folderName & sep) then
          click (first button of w whose subrole is "AXCloseButton")
          set closed to closed + 1
        end if
      end repeat
    end repeat
  end tell
  return closed
end run
EOF
  )" || { echo "  couldn't close its VS Code window: $closed" >&2; return 0; }
  [ "$closed" = 0 ] || echo "→ closed $closed VS Code window(s) for $1"
}

exclude_from_git() {
  local exclude
  exclude="$(git -C "$MAIN" rev-parse --path-format=absolute --git-common-dir)/info/exclude"
  grep -qxF "$1" "$exclude" 2>/dev/null || echo "$1" >> "$exclude"
}

cmd_new() {
  local name="" from="" clean=0
  while [ $# -gt 0 ]; do
    case "$1" in
      --from) from="$2"; shift 2 ;;
      --clean) clean=1; shift ;;
      -*) die "unknown option $1" ;;
      *) [ -z "$name" ] || die "one name only"; name="$1"; shift ;;
    esac
  done
  [ -n "$name" ] || die "usage: worktree.sh new <name> [--from <ref>] [--clean]"
  git check-ref-format --branch "$name" >/dev/null || die "'$name' isn't a valid branch name"

  local s path port
  s="$(slug "$name")"; path="$WT_ROOT/$s"
  [ ! -e "$path" ] || die "$path already exists"
  mkdir -p "$WT_ROOT"
  port="$(pick_port)"

  echo "→ worktree $path"
  if git -C "$MAIN" show-ref --verify --quiet "refs/heads/$name"; then
    [ -z "$from" ] || die "branch $name already exists; drop --from"
    git -C "$MAIN" worktree add "$path" "$name"
  else
    git -C "$MAIN" worktree add -b "$name" "$path" "${from:-HEAD}"
  fi

  if [ -z "$from" ] && [ "$clean" -eq 0 ]; then
    echo "→ carrying over uncommitted changes"
    git -C "$MAIN" diff --binary HEAD | git -C "$path" apply --allow-empty
    (cd "$MAIN" && git ls-files --others --exclude-standard -z | xargs -0 -I{} sh -c \
      'mkdir -p "$1/$(dirname "$2")" && cp -p "$2" "$1/$2"' _ "$path" {})
  fi

  echo "$port" > "$path/$PORT_FILE"
  exclude_from_git "/$PORT_FILE"
  # cp -c clones on APFS: a near-instant copy that takes no extra disk space until a file changes.
  if [ -d "$MAIN/node_modules" ]; then
    echo "→ cloning node_modules"
    cp -cR "$MAIN/node_modules" "$path/node_modules"
  fi
  open_vscode "$path"

  cat <<EOF

Done: $path  (branch $name)

From $path:
  npm run dev -- --port $port      dev server at http://localhost:$port
  npm run build
EOF
}

cmd_rm() {
  local name="" force=0
  while [ $# -gt 0 ]; do
    case "$1" in
      --force) force=1; shift ;;
      -*) die "unknown option $1" ;;
      *) name="$1"; shift ;;
    esac
  done
  [ -n "$name" ] || die "usage: worktree.sh rm <name> [--force]"
  local s path branch=""
  s="$(slug "$name")"; path="$WT_ROOT/$s"
  [ -d "$path" ] || die "no worktree at $path"

  branch="$(git -C "$path" branch --show-current)"
  if [ "$force" -eq 0 ] && [ -n "$(git -C "$path" status --porcelain)" ]; then
    git -C "$path" status --short
    die "the worktree has uncommitted changes (above); commit them, or rm --force to discard them"
  fi
  close_vscode "$s"

  echo "→ removing worktree $path"
  git -C "$MAIN" worktree remove --force "$path"
  if [ -n "$branch" ]; then
    if git -C "$MAIN" branch -d "$branch" >/dev/null 2>&1; then
      echo "→ deleted merged branch $branch"
    else
      echo "→ kept branch $branch (not merged; git branch -D $branch to delete it)"
    fi
  fi
}

cmd_ls() {
  local f
  git -C "$MAIN" worktree list
  for f in "$WT_ROOT"/*/"$PORT_FILE"; do
    [ -f "$f" ] || continue
    printf '%s  dev http://localhost:%s\n' "$(basename "$(dirname "$f")")" "$(cat "$f")"
  done
}

case "${1:-}" in
  new) shift; cmd_new "$@" ;;
  rm) shift; cmd_rm "$@" ;;
  ls) cmd_ls ;;
  *) sed -n '2,16p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
