#!/bin/bash
# gen/free/shots.sh <dir> <tag> [pages…] — quick small look at pages, both shapes
cd "$(dirname "$0")"; D=$1;T=$2;shift 2; node paintbook.mjs $D/b --s=.4 --j=5 "$@" 2>&1 | cut -c1-240 | grep -v "^ *at"
if [ $# -eq 0 ]; then P=(01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33); python3 sheetbook.py $D/b $D/${T}Pa.png portrait ${P[@]:0:18} & python3 sheetbook.py $D/b $D/${T}Pb.png portrait ${P[@]:18} & python3 sheetbook.py $D/b $D/${T}La.png land ${P[@]:0:18} & python3 sheetbook.py $D/b $D/${T}Lb.png land ${P[@]:18} & wait
else python3 sheetbook.py $D/b $D/${T}P.png portrait "$@" & python3 sheetbook.py $D/b $D/${T}L.png land "$@" & wait; fi
