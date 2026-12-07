#!/bin/bash
# Weekly update wrapper: run the kit update, then re-apply local skill trims.
set -u
"$HOME/dev/bocchi-claude-kit/update.sh"
node "$HOME/.agents/scripts/apply-skill-trims.mjs"
