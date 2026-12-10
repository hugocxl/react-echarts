// Runs after `next build`. Writes into out/ the files crawlers and AI
// assistants look for: sitemap.xml, llms.txt, llms-full.txt and a Markdown
// copy of every page at its URL plus `.md`.
const fs = require('node:fs')
const path = require('node:path')
const { listPages, docsDir } = require('./pages')

const SITE_URL = 'https://hugocxl.github.io/react-echarts'
const outDir = path.join(docsDir, 'out')
const pkg = JSON.parse(
	fs.readFileSync(path.join(docsDir, '..', 'package.json'), 'utf8')
)
const repoUrl = pkg.repository.url

const pageUrl = (page) =>
	page.route === '/' ? `${SITE_URL}/` : `${SITE_URL}${page.route}`
const markdownPath = (page) =>
	page.route === '/' ? '/index.md' : `${page.route}.md`

function dedent(block) {
	const lines = block.replace(/^\n+|\s+$/g, '').split('\n')
	const indent = Math.min(
		...lines
			.filter((line) => line.trim())
			.map((line) => line.match(/^ */)[0].length)
	)
	return lines.map((line) => line.slice(indent)).join('\n')
}

// The pages are MDX. This keeps their Markdown and turns the few components
// they use into plain Markdown.
function toMarkdown(page) {
	let text = page.body
		.replace(/^import .*$/gm, '')
		.replace(/<Callout[^>]*>([\s\S]*?)<\/Callout>/g, (_, inner) =>
			inner
				.trim()
				.split('\n')
				.map((line) => `> ${line.trim()}`.trimEnd())
				.join('\n')
		)
		.replace(
			/^[ \t]*<Tabs\.Tab>([\s\S]*?)<\/Tabs\.Tab>/gm,
			(_, inner) => `${dedent(inner)}\n`
		)
		.replace(/^\s*<\/?Tabs[^>]*>\s*$/gm, '')
		.replace(/<iframe[\s\S]*?\/>/g, (tag) => {
			const src = tag.match(/src='([^']+)'/)?.[1]
			return src ? `[Open the playground on CodeSandbox](${src})` : ''
		})
		// Layout-only JSX, such as the hero of the home page.
		.replace(/^<div[\s\S]*?^<\/div>$/gm, '')
		.replace(/^<br \/>$/gm, '')
		.replace(/^<\/?main>$/gm, '')
		.replace(/^```(\w+) copy$/gm, '```$1')
		.replace(/\]\(\/(?!\/)([^)]*)\)/g, `](${SITE_URL}/$1)`)
		.replace(/\n{3,}/g, '\n\n')
		.trim()

	if (!/^# /m.test(text)) {
		text = `# ${page.title}\n\n${page.description}\n\n${text}`
	}
	return `${text}\n`
}

function write(file, content) {
	const target = path.join(outDir, file)
	fs.mkdirSync(path.dirname(target), { recursive: true })
	fs.writeFileSync(target, content)
}

const pages = listPages()
const home = pages.find((page) => page.route === '/')

for (const page of pages) {
	const html = page.route === '/' ? 'index.html' : `${page.route}.html`
	if (!fs.existsSync(path.join(outDir, html))) {
		throw new Error(`No built page for ${page.route}`)
	}
	if (!page.description) {
		throw new Error(`${page.file} has no description in its front matter`)
	}
	write(markdownPath(page), toMarkdown(page))
}

write(
	'sitemap.xml',
	`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
	.map(
		(page) =>
			`  <url>\n    <loc>${pageUrl(page)}</loc>${
				page.modified ? `\n    <lastmod>${page.modified}</lastmod>` : ''
			}\n  </url>`
	)
	.join('\n')}
</urlset>
`
)

const link = (page) =>
	`- [${page.name}](${SITE_URL}${markdownPath(page)}): ${page.description}`
const peers = Object.entries(pkg.peerDependencies)
	.map(([name, range]) => `${name} ${range}`)
	.join(' and ')
const intro = `# ${pkg.productName}

> ${home.description}

- npm package: \`${pkg.name}\`, version ${pkg.version} when this file was built
- Install: \`npm i echarts ${pkg.name}\`
- Peer dependencies: ${peers}
- License: ${pkg.license}
- Author: Hugo Corta (https://github.com/hugocxl)
- Source: ${repoUrl}
`

write(
	'llms.txt',
	`${intro}
## Docs

${pages
	.filter((page) => page.route.startsWith('/docs/'))
	.map(link)
	.join('\n')}

## Site

${pages
	.filter((page) => page !== home && !page.route.startsWith('/docs/'))
	.map(link)
	.join('\n')}

## Project

- [Source code](${repoUrl}): The GitHub repository, with issues and discussions.
- [npm package](https://www.npmjs.com/package/${pkg.name}): Published versions of \`${pkg.name}\`.
- [Changelog](${repoUrl}/blob/master/CHANGELOG.md): What changed in each release.
- [Full documentation](${SITE_URL}/llms-full.txt): Every page of this site in one Markdown file.
`
)

write(
	'llms-full.txt',
	`${intro}
${pages
	.filter((page) => page !== home)
	.map((page) => `---\n\nSource: ${pageUrl(page)}\n\n${toMarkdown(page)}`)
	.join('\n')}`
)

console.log(
	`Wrote sitemap.xml, llms.txt, llms-full.txt and ${pages.length} Markdown pages to out/`
)
