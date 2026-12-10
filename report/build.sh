#!/usr/bin/env bash
# Builds report.pdf from report.tex (run inside WSL/Linux from this folder: bash build.sh)
cd "$(dirname "$0")"
latexmk -pdf -interaction=nonstopmode -halt-on-error report.tex > build.log 2>&1
status=$?
grep -E '^!|Overfull|Warning: (Reference|Citation)|Output written' report.log | head -20
# tidy up: remove .aux/.fls/.fdb_latexmk/.out/.log, keep report.pdf (build.log keeps the full output)
[ $status -eq 0 ] && latexmk -c report.tex > /dev/null 2>&1 && rm -f report.log
exit $status
