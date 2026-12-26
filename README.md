# Pack Fan Studio

[Open the studio](https://pack-fan-studio.vercel.app/) · [Open Booster](https://pack-fan-studio.vercel.app/#booster)

An interactive WebGL 2 studio for composing trading card and foil pack renders. Switch between eight scenes, set up lighting and reflections, place stickers, and export PNGs with a background or transparency.

## Build

Use Node.js 22 or newer. The build uses Node's built-in modules and the included assets. No package install or credentials are needed.

For an offline copy, run this command from the repository root and open `Pack-Fan.html` in a WebGL 2 browser.

```sh
node build/bundle.cjs
```

For a static site, build the web version and serve the generated folder. The second command uses Python 3 for local preview.

```sh
node build/bundle.cjs --web
python -m http.server 8000 --bind 127.0.0.1 --directory web/pack-fan-studio
```

Visit [the local Booster scene](http://127.0.0.1:8000/#booster). For deployment, publish only the contents of `web/pack-fan-studio/`.

## Booster

Press **8** to open Booster. Choose **Silver** or **Phantom Forces**, then select **No frame**, **Loops**, **Frame**, or **Wave**. Drag to rotate, Shift-drag to move the light, and scroll to zoom. Use **4K** for a 3840 px long edge. Press **S** to save or **Shift+S** for a transparent PNG.

## Source

- `build/layout.html` contains the controls and rendering loop.
- `build/booster.js`, `build/mercury.js` and `build/slab/` define geometry and materials.
- `build/booster-print.png` contains both front designs. The optional `booster-uv.ps1` baker requires the two original reference photos, which are excluded from this repository. The reverse designs are mockups.
- `build/Charizard.html` is the embedded viewer input used by the bundler.

Third-party artwork and trademarks belong to their respective owners.
