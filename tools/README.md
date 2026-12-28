# Adding a project
Run step 1 in the background and write the texts of step 2 meanwhile.
1. `python3 tools/shoot.py https://site.example/ my-slug [--click "Enter"] [--turn] [--wait 6]`: cover, clip, stills, poster, collage (and the 3D cover, by moving the pointer across the first screen).
2. Copy `tools/example.json`, fill in the texts, then `python3 tools/add.py my.json`: cards, counts, filters, menus, both case studies, sitemap.
3. `python3 tools/check.py`: broken pages, missing files, overflow. Look at /tmp/check.jpg.
4. `bash tools/publish.sh "Add My Site"`: push, wait until live, compare the live files.
