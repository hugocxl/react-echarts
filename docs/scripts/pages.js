// One list of the site's pages, read from the MDX sources, shared by
// next.config.js (dates for structured data) and the post-build generator
// (sitemap, llms.txt, Markdown copies) so none of them is maintained by hand.
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const docsDir = path.join(__dirname, '..')
const pagesDir = path.join(docsDir, 'src', 'pages')

function git(args) {
	try {
		return execFileSync('git', args, {
			cwd: docsDir,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore']
		}).trim()
	} catch {
		return ''
	}
}

// A shallow clone dates every file to the commit that was fetched, which
// would be wrong, so dates are left out unless the full history is there.
const hasHistory = git(['rev-parse', '--is-shallow-repository']) === 'false'

function dates(file) {
	if (!hasHistory) return {}
	const log = git(['log', '--follow', '--format=%cI', '--', file])
	if (!log) return {}
	const lines = log.split('\n')
	return { modified: lines[0], published: lines[lines.length - 1] }
}

function parse(raw) {
	const match = raw.match(/^---\n([\s\S]*?)\n---\n?/)
	const frontMatter = {}
	if (!match) return { frontMatter, body: raw }
	for (const line of match[1].split('\n')) {
		const pair = line.match(/^([A-Za-z]+):\s*(.*)$/)
		if (pair) frontMatter[pair[1]] = pair[2].replace(/^(['"])(.*)\1$/, '$2')
	}
	return { frontMatter, body: raw.slice(match[0].length) }
}

function readMeta(dir) {
	const file = path.join(dir, '_meta.json')
	return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
}

function metaTitle(entry) {
	return typeof entry === 'string' ? entry : entry?.title
}

function walk(dir, route) {
	const meta = readMeta(dir)
	const names = fs
		.readdirSync(dir)
		.filter((name) => !name.startsWith('_'))
		.map((name) => name.replace(/\.mdx$/, ''))
	// Same order as the sidebar: _meta.json first, then the rest by name.
	const ordered = [
		...Object.keys(meta).filter((key) => names.includes(key)),
		...names.filter((name) => !(name in meta)).sort()
	]
	const pages = []
	for (const name of ordered) {
		const full = path.join(dir, name)
		if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
			pages.push(...walk(full, `${route}/${name}`))
			continue
		}
		const file = `${full}.mdx`
		if (!fs.existsSync(file)) continue
		const { frontMatter, body } = parse(fs.readFileSync(file, 'utf8'))
		const heading = body.match(/^# (.+)$/m)?.[1]
		pages.push({
			route: name === 'index' ? route || '/' : `${route}/${name}`,
			file: path.relative(docsDir, file),
			name: heading || metaTitle(meta[name]) || name,
			title: frontMatter.title || heading || metaTitle(meta[name]) || name,
			description: frontMatter.description || '',
			body,
			...dates(file)
		})
	}
	return pages
}

function listPages() {
	return walk(pagesDir, '')
}

module.exports = { listPages, docsDir }
