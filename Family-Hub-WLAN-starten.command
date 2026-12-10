#!/bin/zsh
cd "$(dirname "$0")" || exit 1
print "Family Hub WLAN-Test: Die angezeigte Adresse auf iPhone/iPad in Safari öffnen."
print "Gleiches WLAN verwenden, Mac wach lassen. Beenden mit Ctrl+C."
npm run start:lan
