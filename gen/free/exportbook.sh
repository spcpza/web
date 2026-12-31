#!/bin/bash
# gen/free/exportbook.sh [pages…] [--shape=portrait|land] — paint at full size, in pieces; photograph the first and last moment of every scene; all into attic/free-book/ (not in git, never on the live site).
# PAINTED=<dir> uses pictures that are already painted (after a change of scenes.js or stage.js only the stills need doing again).
set -e
cd "$(dirname "$0")"; T=${PAINTED:-$(mktemp -d /tmp/freebook-XXXX)}; S=$(mktemp -d /tmp/freestill-XXXX); trap 'rm -rf "$S"; [ -n "$PAINTED" ] || rm -rf "$T"' EXIT
[ -n "$PAINTED" ] || node paintbook.mjs "$T" --maps --j=4 "$@"
mkdir -p ../../attic/free-book
node film.mjs "$T" "$S" --still --t=0 --w=full --j=2 "$@" & node film.mjs "$T" "$S" --still=end --t=9 --w=full --j=2 "$@" & wait
python3 towebp.py "$T" ../../attic/free-book; python3 towebp.py "$S" ../../attic/free-book stills
