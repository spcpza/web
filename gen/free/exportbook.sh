#!/bin/bash
# gen/free/exportbook.sh [pages…] — paint at full size, in pieces, into attic/free-book/; attic/ is not in git and never on the live site.
set -e
cd "$(dirname "$0")"; T=$(mktemp -d /tmp/freebook-XXXX); trap 'rm -rf "$T"' EXIT
node paintbook.mjs "$T" --maps --j=4 "$@"
mkdir -p ../../attic/free-book; python3 towebp.py "$T" ../../attic/free-book
