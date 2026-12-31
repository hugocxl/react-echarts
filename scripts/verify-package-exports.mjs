import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Module, { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const require = createRequire(import.meta.url)
const expectedExports = ['EChart', 'useConnect', 'useECharts']

assert.equal(pkg.type, 'module', 'package.json should declare "type": "module"')
assert.equal(pkg.main, 'dist/index.cjs', 'main should point to the CJS build')
assert.equal(
	pkg.module,
	'dist/index.js',
	'module should point to the ESM build'
)

const importEntry = path.join(root, pkg.exports['.'].import.default)
const requireEntry = path.join(root, pkg.exports['.'].require.default)

// Node's ESM resolver must pick the import condition instead of main, while
// require() must keep resolving to a CommonJS build.
assert.equal(
	import.meta.resolve(pkg.name),
	pathToFileURL(importEntry).href,
	'ESM import should resolve to the ESM build'
)
assert.equal(
	require.resolve(pkg.name),
	requireEntry,
	'CommonJS require should resolve to the CJS build'
)
assert.notEqual(
	importEntry,
	requireEntry,
	'import and require should use different builds'
)
assert.equal(
	import.meta.resolve(`${pkg.name}/dist/index.mjs`),
	pathToFileURL(importEntry).href,
	'the legacy dist/index.mjs subpath should resolve to the ESM build'
)

const [esmSource, cjsSource] = await Promise.all([
	readFile(importEntry, 'utf8'),
	readFile(requireEntry, 'utf8')
])
assert.match(
	esmSource,
	/from "echarts\/core\.js"/,
	'ESM build should import echarts/core as ESM'
)
assert.doesNotMatch(
	esmSource,
	/require\("echarts\/core\.js"\)/,
	'ESM build should not require echarts/core'
)
assert.match(
	cjsSource,
	/require\("echarts\/core\.js"\)/,
	'CJS build should require echarts/core as CJS'
)

// echarts/core is ESM-only in echarts 5 and older echarts releases do not map
// the extensionless subpath for native ESM, so stub the peer while loading our
// CJS entry. This checks our own build on every Node version instead of
// depending on the runtime's require(esm) support.
const originalLoad = Module._load
Module._load = function (request, parent, isMain) {
	if (request === 'echarts/core.js') {
		return { init() {}, use() {}, connect() {}, disconnect() {} }
	}
	return originalLoad.call(this, request, parent, isMain)
}
let cjs
try {
	cjs = require(pkg.name)
} finally {
	Module._load = originalLoad
}

for (const name of expectedExports) {
	assert.equal(typeof cjs[name], 'function', `CJS build should export ${name}`)
}

console.log(
	'Verified package exports: import -> dist/index.js (ESM), require -> dist/index.cjs (CJS).'
)
