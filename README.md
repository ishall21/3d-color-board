# 3D Color Board

A static HTML/CSS/JavaScript + SVG board for arranging 3D digit patterns. It includes exactly ten permanent digit boxes (`5` at the far left, then `6, 7, 8, 9, 0, 1, 2, 3, 4`), draggable positions, independent editable colored connections, and JSON/SVG/PNG export.

## Run locally

Open `index.html` in a modern browser. No build tools or dependencies are required.

## Publish with GitHub Pages

1. Create a GitHub repository (for example, `3d-color-board`).
2. Upload `index.html`, `styles.css`, `app.js`, `README.md`, and `.nojekyll` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish the site.

## Use

- Enter a three-digit result. The final digit is detected automatically (`800` → `0`) and highlighted.
- Drag boxes to reposition them.
- Select **Connect**, then tap/click a starting digit and a destination digit.
- Change each connection's color independently in the Connections list; delete individual lines or clear all lines.
- Export/import JSON to preserve positions, result, and per-line colors. Export the board as SVG or PNG.

This is a visual pattern-recording tool, not a lottery prediction system. Random draw results cannot be reliably predicted from past results or line patterns.
### Automatic result reset
When a complete 3-digit result is entered, the board automatically rearranges the ten boxes starting from the result’s last digit (for example, 800 gives 0–9), and clears all colored connections.


## Release

**Version:** v1.0.0  
**Release name:** 3D Color Board v1.0.0

Initial public release with a default 3D result of `800`, ten draggable digit boxes (0–9), editable color-coded connections, automatic digit rearrangement and connection clearing when the result changes, JSON import/export, and SVG/PNG export. Built with HTML, CSS, JavaScript, and SVG; deployable on GitHub Pages.
