import Image from 'next/image'
import { useRouter } from 'next/router'
import { useConfig } from 'nextra-theme-docs'
import type { ThemeConfig } from 'nextra/types'

const SITE_NAME = 'React ECharts'
const SITE_URL = 'https://hugocxl.github.io/react-echarts'
const REPO_URL = 'https://github.com/hugocxl/react-echarts'
const NPM_URL = 'https://www.npmjs.com/package/@kbox-labs/react-echarts'
const SOCIAL_IMAGE = `${SITE_URL}/og.jpg`
const DEFAULT_DESCRIPTION =
	'React ECharts is an open-source React library for Apache ECharts: a declarative EChart component and the useECharts and useConnect hooks, written in TypeScript.'

const PAGE_DATES: Record<string, { modified: string; published: string }> =
	JSON.parse(process.env.PAGE_DATES || '{}')

const AUTHOR = {
	'@type': 'Person',
	'@id': 'https://hugocxl.com/#person',
	name: 'Hugo Corta',
	url: 'https://hugocxl.com/',
	sameAs: [
		'https://github.com/hugocxl',
		'https://x.com/hugocxl',
		'https://www.linkedin.com/in/hugocxl'
	]
}

function usePage() {
	const { asPath } = useRouter()
	const { title, frontMatter } = useConfig()
	const route = asPath.split(/[?#]/)[0] || '/'
	const isHome = route === '/'

	return {
		route,
		isHome,
		// GitHub Pages serves the home with a trailing slash and every other
		// page without one.
		url: isHome ? `${SITE_URL}/` : `${SITE_URL}${route}`,
		name: title as string,
		title: isHome ? (title as string) : `${title} – ${SITE_NAME}`,
		description: (frontMatter.description as string) || DEFAULT_DESCRIPTION,
		dates: PAGE_DATES[route]
	}
}

function structuredData(page: ReturnType<typeof usePage>) {
	const website = {
		'@type': 'WebSite',
		'@id': `${SITE_URL}/#website`,
		url: `${SITE_URL}/`,
		name: SITE_NAME,
		description: 'ECharts for React',
		inLanguage: 'en',
		publisher: { '@id': AUTHOR['@id'] }
	}
	const library = {
		'@type': 'SoftwareSourceCode',
		'@id': `${SITE_URL}/#library`,
		name: SITE_NAME,
		alternateName: '@kbox-labs/react-echarts',
		description: DEFAULT_DESCRIPTION,
		url: `${SITE_URL}/`,
		codeRepository: REPO_URL,
		programmingLanguage: 'TypeScript',
		license: 'https://opensource.org/licenses/MIT',
		image: SOCIAL_IMAGE,
		author: { '@id': AUTHOR['@id'] },
		sameAs: [REPO_URL, NPM_URL]
	}

	if (page.isHome) {
		return {
			'@context': 'https://schema.org',
			'@graph': [website, library, AUTHOR]
		}
	}

	const crumbs = [{ name: SITE_NAME, url: `${SITE_URL}/` }]
	if (page.route.startsWith('/docs/')) {
		crumbs.push({ name: 'Docs', url: `${SITE_URL}/docs/introduction` })
	}
	if (crumbs[crumbs.length - 1].url !== page.url) {
		crumbs.push({ name: page.name, url: page.url })
	}

	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'TechArticle',
				'@id': `${page.url}#article`,
				headline: page.name,
				description: page.description,
				url: page.url,
				mainEntityOfPage: page.url,
				inLanguage: 'en',
				image: SOCIAL_IMAGE,
				...(page.dates && {
					datePublished: page.dates.published,
					dateModified: page.dates.modified
				}),
				author: { '@id': AUTHOR['@id'] },
				publisher: { '@id': AUTHOR['@id'] },
				isPartOf: { '@id': website['@id'] },
				about: { '@id': library['@id'] }
			},
			{
				'@type': 'BreadcrumbList',
				itemListElement: crumbs.map((crumb, index) => ({
					'@type': 'ListItem',
					position: index + 1,
					name: crumb.name,
					item: crumb.url
				}))
			},
			website,
			library,
			AUTHOR
		]
	}
}

const config: ThemeConfig = {
	logo: (
		<div className='nx-flex nx-items-center'>
			<Image alt='' src={'/react-echarts/icon.png'} width={32} height={32} />
			<span className='nx-ml-2 nx-text-xl nx-font-bold nx-tracking-tight nx-text-slate-900 dark:nx-text-slate-100'>
				React ECharts
			</span>
		</div>
	),
	docsRepositoryBase: `${REPO_URL}/tree/master/docs`,
	project: {
		link: REPO_URL
	},
	toc: {
		backToTop: true
	},
	useNextSeoProps() {
		const page = usePage()

		return {
			title: page.title,
			titleTemplate: '%s',
			description: page.description,
			canonical: page.url,
			openGraph: {
				type: page.isHome ? 'website' : 'article',
				url: page.url,
				title: page.title,
				description: page.description,
				siteName: SITE_NAME,
				locale: 'en_US',
				images: [
					{
						url: SOCIAL_IMAGE,
						width: 1200,
						height: 630,
						alt: 'React ECharts, ECharts for React',
						type: 'image/jpeg'
					}
				]
			},
			twitter: {
				cardType: 'summary_large_image',
				site: '@hugocxl',
				handle: '@hugocxl'
			},
			additionalMetaTags: [
				{ name: 'author', content: 'Hugo Corta' },
				{ name: 'apple-mobile-web-app-title', content: SITE_NAME }
			],
			additionalLinkTags: [
				{ rel: 'icon', type: 'image/png', href: '/react-echarts/favicon.png' },
				{
					rel: 'apple-touch-icon',
					sizes: '180x180',
					href: '/react-echarts/apple-touch-icon.png'
				},
				{ rel: 'manifest', href: '/react-echarts/site.webmanifest' },
				{
					rel: 'sitemap',
					type: 'application/xml',
					href: '/react-echarts/sitemap.xml'
				},
				{
					rel: 'alternate',
					type: 'text/markdown',
					href: `${SITE_URL}${page.isHome ? '/index' : page.route}.md`
				}
			]
		}
	},
	// Replaces Nextra's default head, which describes Nextra itself.
	head: function Head() {
		const page = usePage()

		return (
			<script
				type='application/ld+json'
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD has to be inline.
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(structuredData(page)).replace(/</g, '\\u003c')
				}}
			/>
		)
	},
	footer: {
		text: (
			<span>
				{/* The year at build time can differ from the reader's. */}
				MIT <span suppressHydrationWarning>{new Date().getFullYear()}</span> ©{' '}
				<a href={REPO_URL} target='_blank' rel='noreferrer'>
					React ECharts
				</a>
			</span>
		)
	}
}

export default config
