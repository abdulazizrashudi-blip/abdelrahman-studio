Readable sources for the site's 3D scenes. Nothing in this folder is published.

- city-world.js, flight-rig.js: the city (home tour and signal-city page)
- harbour-worker.js: runs the city off the main thread
- plot.js: the "your place here" scene, drawn offline by plot-frames.py into /plot (phones only show the pictures)
- hero.py: the glossy studio mark on the first screen (Blender/Cycles, `pip install bpy`)

After an edit run `sh _src/build.sh`, which rewrites assets/city-world-v2.js and assets/harbour-worker-v2.js.
