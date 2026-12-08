#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
Q='[out:json][timeout:90];(way["highway"](43.952,28.626,43.975,28.660);way["railway"](43.952,28.626,43.975,28.660);way["natural"~"coastline|beach|water"](43.945,28.626,43.980,28.665);way["amenity"="parking"](43.952,28.626,43.975,28.660);way["tourism"="camp_site"](43.952,28.626,43.975,28.660);way["name"="Nibiru"];way["leisure"](43.955,28.630,43.970,28.650);way["landuse"](43.955,28.630,43.970,28.650);way["man_made"](43.950,28.640,43.970,28.660);way["building"](43.958,28.626,43.975,28.660););out geom;'
for ep in https://overpass-api.de/api/interpreter https://maps.mail.ru/osm/tools/overpass/api/interpreter https://overpass.kumi.systems/api/interpreter; do
  if curl -sf -m 120 -A "beach-please-map/0.1" "$ep" --data-urlencode "data=$Q" -o data-raw/overpass.json.tmp && head -c 1 data-raw/overpass.json.tmp | grep -q '{'; then
    mv data-raw/overpass.json.tmp data-raw/overpass.json
    echo "fetched from $ep"
    exit 0
  fi
done
echo "all Overpass endpoints failed" >&2
exit 1
