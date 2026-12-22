# s7s Media Production | Portfolio 2026

Portfolio site for Hussein Mohamed (video editor, motion designer, videographer), in the s7s black & white identity.

- `index.html`, `style.css`, `main.js`: the whole site (static, GitHub Pages).
- `hero3d.js`: 3D chrome s7s mark in the hero (Three.js 0.160 from jsDelivr, loaded through the import map in `index.html`). Falls back to the flat SVG mark without WebGL.
- `assets/fonts`: New Title (headings) + Satoshi (body), from Fontshare.
- `assets/logo`: s7s logo SVGs and favicons.
- `assets/thumbs`: branded thumbnail per video. Replace each JPG with a version that has a real frame (same file name, 1280×720, or 720×1280 for reels).
- Each work tile plays its Google Drive video in an in-page player (Drive's /preview embed), with an Open on Drive button.
