#!/usr/bin/env bash
# SPK-002: is a branch's work already on the default branch? Uses git alone (OQ-018).
# Usage: detect.sh <default-branch> <branch>...   Prints: <branch> merged|kept <how or unmerged count>
set -euo pipefail
main="$1"; shift
for b in "$@"; do
  if git merge-base --is-ancestor "$b" "$main"; then echo "$b merged ancestor"; continue; fi
  mb=$(git merge-base "$main" "$b")
  # Squash merge: one commit with the branch's whole change, compared by patch-id.
  tmp=$(git commit-tree "$b^{tree}" -p "$mb" -m squash-probe)
  if git cherry "$main" "$tmp" | grep -q '^-'; then echo "$b merged squash"; continue; fi
  # Rebase merge: every commit has an equivalent on the default branch.
  plus=$(git cherry "$main" "$b" | grep -c '^+' || true)
  if [ "$plus" -eq 0 ]; then echo "$b merged rebase"; continue; fi
  echo "$b kept $plus"
done
