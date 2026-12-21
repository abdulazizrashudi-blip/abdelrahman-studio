#!/bin/sh
# Rebuilds the 3D bundles from the readable sources in this folder.
cd "$(dirname "$0")/.." || exit 1
npx --yes esbuild@0.25 _src/harbour-worker.js --bundle --minify --format=esm --target=es2022 --outfile=assets/harbour-worker-v2.js
npx --yes esbuild@0.25 _src/city-world.js --minify --format=esm --target=es2022 | sed 's#\.\./assets/#./#g' > assets/city-world-v2.js
npx --yes esbuild@0.25 _src/plot.js --minify --format=esm --target=es2022 | sed 's#\.\./assets/#./#g' > assets/plot.js
