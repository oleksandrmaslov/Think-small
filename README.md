# Think Small

An interactive longread about the Volkswagen Beetle and the Doyle Dane Bernbach campaign that sold it to America. Russian text; English and German are planned.

Live: https://oleksandrmaslov.github.io/Think-small/

## Working on it

Static site, no bundler.

```
python3 build.py            # joins src/head.html + src/sections/*.html + src/tail.html into index.html
python3 -m http.server 8000 # then open http://localhost:8000
```

- `src/sections/NN-name.html`, `css/NN-name.css`, `js/sections/NN-name.js`: one chapter each, in page order.
- `js/main.js`: shared toolkit (`window.TS`), generic scroll motion, poster viewer.
- `js/scene3d.js`: the 3D Beetle, drawn through a halftone shader on one fixed canvas. Chapters steer it with `TS.carZone(order, fn)`.
- `css/95-system.css`, `js/sections/91-system.js`: editorial layer (chapter rows, captions, measure, running chapter indicator).
- `CONVENTIONS.md`: units, grid, classes and the car-zone contract.

Pushing to `main` deploys to GitHub Pages through `.github/workflows/pages.yml` (Settings → Pages → Source must be "GitHub Actions").

## Credits and licences

See `CREDITS.md`. The 3D model is "VW Beetle" by LucasPresoto, CC BY 4.0.
