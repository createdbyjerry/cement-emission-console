# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-04

First tagged release. Brings the repo up to the createdbyjerry house standard. The prototype looks and behaves as before.

### Added
- `.github/workflows/pages.yml`: deploys `main` to GitHub Pages through GitHub Actions.
- `.editorconfig`, `.nvmrc` (Node 24), `LICENSE` (MIT) and this changelog.
- `docs/screenshot.png` and `docs/og-image.png`, plus theme-color, Open Graph tags and an SVG favicon on every page.
- A palette layer (`c-`), a spacing scale (`space-`), line-height (`lh-`) and component size tokens, so the CSS uses tokens instead of raw values.
- Media overrides in `tokens.json`: tighter spacing below 860px, and no panel animation for `prefers-reduced-motion`.
- Design system page: spacing scale, line heights and media overrides tables.

### Changed
- Restored the dotfiles the web upload stripped: `github/` → `.github/`, `gitignore` → `.gitignore`, `nojekyll` → `.nojekyll`.
- `workflows/tokens.yml` → `ci.yml`: runs on pushes to `main` and on pull requests, with the Node version from `.nvmrc`.
- `package.json`: renamed to `cement-emission-console`; adds license, author, repository and homepage; Node `>=22`; standard `start`, `tokens:build`, `tokens:check` and `tokens:watch` scripts.
- `tokens/tokens.json`: from W3C DTCG to the house `groups`/`media` format. Tokens now use the standard prefixes (for example `--layout-float-gap` → `--space-float`, `--font-size-sm` → `--fs-sm`, `--elevation-float` → `--shadow-float`).
- `scripts/build-tokens.mjs` rewritten for the new format. Writes only `tokens.css`, under the standard header, and fails on duplicate names, unknown references, self references and cycles.
- The design system page reads `tokens/tokens.json` directly, so it can't drift from the source.
- JavaScript: ten global-scope scripts became ES modules with one entry per page.
- Three.js: 0.147.0 global build → 0.187.0 through an importmap, with OrbitControls from `three/addons/`.
- jsPDF: now served from jsDelivr and loaded on the first PDF export instead of on page load.
- `console.css` → `app.css` and `docs.css` → `design-system.css`.
- The design system page no longer uses inline `style` attributes, and fits a 360px screen without sideways scrolling.
- README rewritten to the house template.

### Removed
- `assets/data/tokens.json`, the generated copy of the tokens that could drift from the source.
- Unused tokens: `color.surface.card-strong`, `shape.frame-corner`, `shape.frame-stroke`, `layout.dash-card-gap` and `motion.fade`.

[1.0.0]: https://github.com/createdbyjerry/cement-emission-console/releases/tag/v1.0.0
