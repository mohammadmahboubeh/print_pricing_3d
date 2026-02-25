# Parametric 3D Lamp Designer (Browser-only)

A React + TypeScript + Vite app for designing printable lamp shades fully in-browser.

## Features

- **3D viewer** with orbit controls, x-ray mode, and explode view.
- **Parametric lamp CAD** (cylinder + tapered shade) generated in a **Web Worker**.
- **Pattern types**:
  - Dot perforations
  - Vertical slots
  - Spiral pattern (stacked slot segments)
- **Validation** for wall thickness, feature size, and margin safety.
- **Binary STL export** in **millimeter units**.
- **Preview quality flow**:
  - Low-quality while dragging sliders
  - High-quality when interaction is released

## Project Structure

```txt
src/
  ui/        # Panels, controls, app state
  viewer/    # Three.js scene + rendering
  cad/       # Geometry, validation, STL conversion
  worker/    # CAD worker (async generation)
```

## Run locally

### Prerequisites

- Node.js 20+ (recommended)
- npm 10+

### Start development server

```bash
npm install
npm run dev
```

Then open the localhost URL printed by Vite (typically `http://localhost:5173`).

### Production build and preview

```bash
npm run build
npm run preview
```

### One-command verification

```bash
npm run check
```

This runs type-check + production build.

## How to test it

### 1) Automated checks

```bash
npm install
npm run lint
npm run build
# or run both in one step
npm run check
```

Expected results:
- `npm run lint` completes with no TypeScript errors.
- `npm run build` produces a `dist/` folder with no compile errors.

### 2) Manual functional test checklist

Run:

```bash
npm run dev
```

Then verify in the browser:

1. **Base generation**
   - App loads with the 3-column layout (controls / viewer / stats).
   - A lamp model is visible in the center viewer.
2. **Shape controls**
   - Switch between **Cylinder** and **Tapered Shade** and confirm geometry updates.
   - Adjust height/top/bottom diameter and verify dimensions in the right panel update.
3. **Pattern controls**
   - Toggle between **Dot perforations**, **Vertical slots**, and **Spiral stacked slots**.
   - Change feature size / spacing / twist and confirm the pattern changes on the model.
4. **Viewer controls**
   - Orbit/pan/zoom works with mouse.
   - Enable **X-ray mode** and confirm material transparency/wireframe effect.
   - Move **Explode View** slider and verify inner/outer surfaces separate.
5. **Validation checks**
   - Set wall thickness below `1.2mm` and verify an error appears.
   - Set feature size below `1.0mm` and verify an error appears.
   - Lower margins and spacing to trigger warnings.
6. **Debounced preview quality**
   - While dragging sliders, model refresh should remain responsive.
   - On release, model should refine to higher quality.
7. **Export**
   - Click **Download STL (binary, mm)**.
   - Open the STL in a slicer and confirm scale is in millimeters.

## Notes on OpenCascade WASM

The worker initializes `opencascade.js` and is structured so CAD generation remains client-side. You can replace the current mesh construction path with true BRep generation + tessellation while keeping the same worker contract (`LampParams -> CadResponse`).

## Adding a new pattern

1. Open `src/cad/mesh.ts`.
2. Extend `PatternType` in `src/ui/types.ts`.
3. Add the selection option in `src/ui/ControlPanel.tsx`.
4. Add a new branch inside `isPatternCut(...)`:
   - Inputs available: height (`y`), angle, circumference, full params.
   - Return `true` to cut/skip faces for that UV location.
5. Optionally tune validation rules in `src/cad/validation.ts`.

## Export format

- Binary STL (`model/stl`)
- Coordinates interpreted as millimeters.

