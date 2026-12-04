# Halden Ridge Emissions Console

A prototype operator console for Halden Ridge, a fictional cement plant: live CO2 emissions in 3D, automated capture vents, an AI copilot and regulator-ready reports, all built on a token-driven design system.

[![CI](https://github.com/createdbyjerry/cement-emission-console/actions/workflows/ci.yml/badge.svg)](https://github.com/createdbyjerry/cement-emission-console/actions/workflows/ci.yml)
[![Pages](https://github.com/createdbyjerry/cement-emission-console/actions/workflows/pages.yml/badge.svg)](https://createdbyjerry.github.io/cement-emission-console/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Halden Ridge Emissions Console screenshot](docs/screenshot.png)

**Live demo:** https://createdbyjerry.github.io/cement-emission-console/
**Design system:** https://createdbyjerry.github.io/cement-emission-console/design-system/

## Features
- **The plant is the canvas.** A flat, technical-drawing 3D view of two clinker lines fills the screen. Smoke shifts from yellow to red as emissions rise, fence-line sensors change colour and an air scanner sweeps the site.
- **Automation acts, humans decide.** Each line has a capture vent that opens on its own when CO2 passes its trigger and logs every run. Only the operator can shut a line down, and always through a confirmation step.
- **Regulatory overview.** Permit status, CO2 released, intensity against target, annual cap use, trends, CO2 by source, a per-line table and the exceedance register for the last 7 days, the last 30 days or the year to date. Export a PDF compliance report, the emissions data (CSV) or the register (CSV).
- **AI copilot.** Ask about last night's production, vent activity, trends or compliance. It pulls records before answering, draws charts and can recommend a shutdown, but never perform one. On GitHub Pages it runs a labelled demo script; as a published Claude artifact it uses Claude live.
- **Try it in two minutes.** Wait about 20 seconds and Line 1's kiln runs hot, its vent opens and an alarm fires. Press **Shut down…** on its card, ask the copilot *"How did last night's production go?"*, or use **Simulate kiln upset** for another incident. `[` and `\` collapse the two side columns.
- **Living design system.** `/design-system/` renders every token straight from `tokens/tokens.json` and shows each component with the prototype's own classes.

All data is synthetic. The plant, its permit, the emissions cap and every figure are invented, generated from a fixed seed so the same story appears on every load.

## Quick start
    git clone https://github.com/createdbyjerry/cement-emission-console.git
    cd cement-emission-console
    npm start        # http://localhost:8080

Open `/` for the prototype and `/design-system/` for the design system. Use a server rather than opening the files directly: browsers block ES modules and the token fetch on `file://`.

## Design tokens
Edit `tokens/tokens.json`, run `npm run tokens:build`, commit both files.
CI fails if `tokens.css` is stale. `npm run tokens:watch` rebuilds on every save.

177 tokens in nine groups: palette (`c-`), semantic colours (`color-`), 3D scene (`scene-`), typography (`font-`, `fs-`, `lh-`, `ls-`), spacing (`space-`), radius (`radius-`), shadow and effects (`shadow-`, `glow-`, `blur-`), layout (`bp-`, `size-`) and motion (`motion-`). `{name}` references compile to `var(--name)`, so the accent flows through charts, the emission scale, the 3D outlines and the PDF. `space-N` is N hundredths of a rem. Two media blocks tighten `space-float` below 860px and zero `motion-panel` for `prefers-reduced-motion`.

The 3D scene and the PDF report can't use CSS directly, so `assets/js/lib.js` reads tokens at runtime with `token()`, `tokenNumber()`, `tokenSeconds()` and `tokenRgb()`, each with a fallback.

## Project structure
```
cement-emission-console/
├── .github/
│   └── workflows/
│       ├── ci.yml                CI: npm run tokens:check on pushes to main and pull requests
│       └── pages.yml             Deploys main to GitHub Pages
├── assets/
│   ├── css/
│   │   ├── tokens.css            Generated from tokens/tokens.json. Don't edit
│   │   ├── base.css              Reset, page defaults, type
│   │   ├── components.css        Component library, shared by the prototype and the design system
│   │   ├── app.css               Prototype layout: full-screen 3D view, floating columns, line-card dock
│   │   └── design-system.css     Design system page layout
│   ├── images/
│   │   └── favicon.svg
│   └── js/
│       ├── main.js               Prototype entry: boots the simulation and detects Claude
│       ├── lib.js                Formatting, DOM helpers, SVG charts, token access
│       ├── plant.js              Plant constants and synthetic history
│       ├── simulation.js         Live simulation: production, upsets, vents, alarms, sensors
│       ├── reports.js            Production reports, event log, compliance summary
│       ├── ui.js                 Stats, line cards, tabs, chat rendering
│       ├── copilot.js            Copilot tools, live and demo modes
│       ├── scene.js              3D plant (Three.js)
│       ├── overview.js           Regulatory overview and PDF/CSV exports
│       ├── layout.js             Collapsible columns, scroll fades, 3D framing
│       └── design-system.js      Design system entry: renders tokens from tokens/tokens.json
├── design-system/
│   └── index.html                The design system
├── docs/
│   ├── og-image.png              Link preview, 1200×630
│   └── screenshot.png            README screenshot, 1600×900
├── scripts/
│   └── build-tokens.mjs          Token compiler (--check, --watch), zero dependencies
├── tokens/
│   └── tokens.json               Design tokens: the single source of truth
├── .editorconfig
├── .gitignore
├── .nojekyll
├── .nvmrc
├── CHANGELOG.md
├── LICENSE
├── README.md
├── index.html                    The prototype
└── package.json
```

## Deploy
Pushing to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.

## Tech stack
Plain HTML, CSS and JavaScript (ES modules, no framework, no bundler). [Three.js](https://threejs.org/) 0.187.0 through an importmap from jsDelivr, with OrbitControls from `three/addons/`. [jsPDF](https://github.com/parallax/jsPDF) 2.5.1, loaded from jsDelivr on the first PDF export. Node 24 (see `.nvmrc`) only to build tokens and run the local server.

The copilot's live mode uses the Claude artifact runtime (`window.claude`), which only exists when the page runs as a published Claude artifact. GitHub Pages can't safely hold an API key, so the hosted demo uses the scripted mode. To go live elsewhere, put a small server in front of the Claude API and point `copilot.js` at it: the tool definitions in `TOOLS` map onto the Messages API once `inputSchema` is renamed `input_schema`.

## Credits
- [Three.js](https://threejs.org/) (MIT) and [jsPDF](https://github.com/parallax/jsPDF) (MIT), served by [jsDelivr](https://www.jsdelivr.com/).
- [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) and [Archivo](https://fonts.google.com/specimen/Archivo) (SIL Open Font License) from Google Fonts.
- Halden Ridge, its permit and all its data are fictional.

## License
Code: [MIT](LICENSE). Art, 3D models and images: © Jerry Borunda, all rights reserved.
