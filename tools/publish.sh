#!/bin/bash
# Commit, push to main, nudge Vercel if it misses the push, and compare every changed file with the live one.
cd "$(dirname "$0")/.."; git add -A; git commit -qm "$1"; B=$(git ls-remote origin refs/heads/main | cut -f1)
git merge-base --is-ancestor "$B" HEAD || { echo "main moved, stop"; exit 1; }
git push -q origin HEAD:main || exit 1
FILES=$(git diff --name-only --diff-filter=AM "$B" HEAD | grep -v '^tools\|/\.\|^\.\|vercel.json'); S=https://abdelrahmanstudio.store/
[ -z "$FILES" ] && { echo "pushed, no site files changed"; exit 0; }
same(){ [ "$(curl -s "$S$1"|sha1sum)" = "$(sha1sum <"$1")" ]; }
P=$(echo "$FILES"|head -1); for i in $(seq 1 24); do same "$P" && break; [ $i = 10 ] && git commit -q --allow-empty -m "Trigger deployment" && git push -q origin HEAD:main; sleep 6; done
export -f same; export S; N=$(echo "$FILES" | xargs -P 8 -I{} bash -c 'same "{}" || echo "DIFF {}"'); [ -z "$N" ] && echo "LIVE: $(echo "$FILES"|wc -l) files match" || { echo "$N"; exit 1; }
