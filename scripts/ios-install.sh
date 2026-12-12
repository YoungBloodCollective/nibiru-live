#!/bin/zsh
set -euo pipefail
cd "$(dirname "$0")/.."
DD="${TMPDIR:-/tmp}/nibiru-ios-dd"
npm run build >/dev/null
npx cap sync ios >/dev/null
UDIDS=($(xcrun devicectl list devices 2>/dev/null | grep -E 'connected|available' | grep -oE '[0-9A-F]{8}-[0-9A-F]{16}'))
if (( ${#UDIDS} == 0 )); then echo "Niciun iPhone conectat."; exit 1; fi
for U in $UDIDS; do
  echo "== $U"
  xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -destination "id=$U" -derivedDataPath "$DD" -allowProvisioningUpdates -allowProvisioningDeviceRegistration build 2>&1 | grep -E "error:|\*\* BUILD" | sort -u
  xcrun devicectl device install app --device "$U" "$DD/Build/Products/Debug-iphoneos/App.app" >/dev/null && echo "instalat"
  xcrun devicectl device process launch --device "$U" ro.ybctech.nibirulive >/dev/null 2>&1 && echo "pornit" || echo "nu pornește încă: pe telefon, Setări, General, VPN și gestionare dispozitive, Ai încredere"
done
