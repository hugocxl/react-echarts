/** @type {import('next').NextConfig} */

const { listPages } = require('./scripts/pages')

const withNextra = require('nextra')({
	theme: 'nextra-theme-docs',
	themeConfig: './theme.config.tsx'
})

// Git dates per route, read in theme.config.tsx for the structured data.
const pageDates = Object.fromEntries(
	listPages()
		.filter((page) => page.modified)
		.map((page) => [
			page.route,
			{ modified: page.modified, published: page.published }
		])
)

module.exports = withNextra({
	output: 'export',
	basePath: '/react-echarts',
	images: {
		unoptimized: true
	},
	env: {
		PAGE_DATES: JSON.stringify(pageDates)
	}
})
