#!/bin/sh
set -e
cd "$(dirname "$0")/.."
DIR="${TMPDIR:-/tmp}/nibiru-relay-build"
mkdir -p "$DIR"
cat native/mac-relay/relay.swift native/multipeer-mesh/ios/Sources/MultipeerMeshPlugin/LanLink.swift > "$DIR/main.swift"
swiftc -O "$DIR/main.swift" -o "$DIR/nibiru-relay"
exec caffeinate -i "$DIR/nibiru-relay" "$@"
