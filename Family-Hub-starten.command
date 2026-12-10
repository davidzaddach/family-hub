#!/bin/zsh
cd "$(dirname "$0")" || exit 1
print "Family Hub: Nach dem Start http://127.0.0.1:4173 im Browser öffnen."
print "Beenden mit Ctrl+C."
npm start
