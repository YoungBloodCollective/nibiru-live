#!/bin/zsh
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ASC_KEY_ID:?lipsește ASC_KEY_ID}" "${ASC_ISSUER_ID:?lipsește ASC_ISSUER_ID}" "${TEAM_ID:?lipsește TEAM_ID}"
BUNDLE_ID="${BUNDLE_ID:-ro.ybctech.nibirulive.beta}"
KEY="$HOME/.appstoreconnect/private_keys/AuthKey_${ASC_KEY_ID}.p8"
[[ -f "$KEY" ]] || { echo "Lipsește $KEY"; exit 1; }
STEP="${1:-all}"
OUT="${TMPDIR:-/tmp}/nibiru-testflight"
ARCHIVE="$OUT/NibiruLive.xcarchive"
PBX=ios/App/App.xcodeproj/project.pbxproj
AUTH=(-allowProvisioningUpdates -authenticationKeyPath "$KEY" -authenticationKeyID "$ASC_KEY_ID" -authenticationKeyIssuerID "$ASC_ISSUER_ID")
mkdir -p "$OUT"
if [[ "$STEP" == all || "$STEP" == archive ]]; then
  npm run build >/dev/null
  npx cap sync ios >/dev/null
  cp "$PBX" "$OUT/project.pbxproj.bak"
  trap 'cp "$OUT/project.pbxproj.bak" "$PBX"' EXIT
  sed -i '' -e "s/DEVELOPMENT_TEAM = [A-Z0-9]*;/DEVELOPMENT_TEAM = $TEAM_ID;/" -e "s/PRODUCT_BUNDLE_IDENTIFIER = ro.ybctech.nibirulive;/PRODUCT_BUNDLE_IDENTIFIER = $BUNDLE_ID;/" "$PBX"
  rm -rf "$ARCHIVE"
  xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' -archivePath "$ARCHIVE" CURRENT_PROJECT_VERSION="$(date +%Y%m%d%H%M)" CODE_SIGNING_ALLOWED=NO "${AUTH[@]}" archive 2>&1 | grep -E "error:|\*\* ARCHIVE" | sort -u
  cp "$OUT/project.pbxproj.bak" "$PBX"
  trap - EXIT
  codesign -f --deep -s - --entitlements ios/App/App/App.entitlements "$ARCHIVE/Products/Applications/App.app" >/dev/null 2>&1
fi
if [[ "$STEP" == all || "$STEP" == upload ]]; then
  cat > "$OUT/ExportOptions.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>method</key><string>app-store-connect</string>
<key>destination</key><string>upload</string>
<key>teamID</key><string>$TEAM_ID</string>
<key>signingStyle</key><string>automatic</string>
<key>testFlightInternalTestingOnly</key><true/>
<key>manageAppVersionAndBuildNumber</key><false/>
</dict></plist>
EOF
  xcodebuild -exportArchive -archivePath "$ARCHIVE" -exportOptionsPlist "$OUT/ExportOptions.plist" -exportPath "$OUT/export" "${AUTH[@]}" 2>&1 | grep -E "error|Upload|EXPORT|uploaded" | sort -u
fi
