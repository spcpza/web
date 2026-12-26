#!/bin/bash
# paint both shapes at once: look.sh <scene> <outdir> [extra]
cd "$(dirname "$0")"; node run.mjs $1 portrait $2 $3 | grep -v ANGLE & node run.mjs $1 land $2 $3 | grep -v ANGLE & wait
