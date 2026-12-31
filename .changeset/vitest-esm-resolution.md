---
'@kbox-labs/react-echarts': patch
---

Fix the package entry points so importing the library no longer fails in Vite/Vitest with `require() of ES Module ... not supported` (#54). The ESM build is exposed to `import`, a CommonJS build remains available for `require()`, and ECharts 5 peer imports use explicit `.js` subpaths to resolve with both older and newer ECharts 5 releases. The previous `dist/index.mjs` deep-import workaround keeps resolving to the ESM build.
