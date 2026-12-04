#!/bin/zsh
# อัปเดตความคืบหน้าใน PEA Maintain Hub (launchd เรียก 08:00 · 14:00) หรือรันมือ: ./tools/hub-refresh/run.sh
set -u
DIR="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$DIR" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
LOG="tools/hub-refresh/logs/$(date +%Y-%m-%d-%H%M).log"

claude -p "/hub-refresh" \
  --permission-mode acceptEdits \
  --allowedTools "mcp__flo__get_board mcp__flo__get_item mcp__flo__list_items mcp__flo__list_epics mcp__flo__list_milestones Artifact ToolSearch Read Write Edit Glob Grep Bash(cp:*) Bash(ls:*) Bash(date:*) Bash(python3:*)" \
  > "$LOG" 2>&1
STATUS=$?

if [[ $STATUS -eq 0 ]] && grep -q 'HUB_REFRESH:' "$LOG"; then
  MSG="$(grep -o 'HUB_REFRESH:.*' "$LOG" | tail -1 | sed 's/HUB_REFRESH: *//')"
  osascript -e "display notification \"อัปเดต Hub แล้ว · $MSG\" with title \"PEA Maintain\""
else
  osascript -e "display notification \"อัปเดต Hub ไม่สำเร็จ ดู $LOG\" with title \"PEA Maintain\" sound name \"Basso\""
fi
exit $STATUS
