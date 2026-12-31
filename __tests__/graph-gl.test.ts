import { expectTypeOf, test } from 'vitest'
import type { EChartsOption } from 'echarts'
import type {
	EChartProps,
	GraphGLCategoryOption,
	GraphGLForceAtlas2Option,
	GraphGLLinkOption,
	GraphGLNodeOption,
	GraphGLSeriesOption
} from '../src'

const nodes: GraphGLNodeOption[] = [
	{ name: 'A', value: 10, x: 0, y: 0, symbolSize: 12 },
	{ name: 'B', value: 6, x: 100, y: 100, symbolSize: 8 }
]

const links: GraphGLLinkOption[] = [
	{ source: 'A', target: 'B', value: 1, lineStyle: { width: 2 } }
]

const categories: GraphGLCategoryOption[] = [
	{ name: 'group', itemStyle: { color: '#5470c6' } }
]

const forceAtlas2: GraphGLForceAtlas2Option = {
	GPU: true,
	steps: 2,
	maxSteps: 1000,
	repulsionByDegree: true,
	edgeWeight: [1, 4],
	nodeWeight: 2,
	gravityCenter: [0, 0]
}

const series: GraphGLSeriesOption = {
	type: 'graphGL',
	name: 'graphGL',
	layout: 'forceAtlas2',
	forceAtlas2,
	nodes,
	links,
	categories,
	roam: true,
	zoom: 1,
	offset: [0, 0],
	symbolSize: 10,
	label: { show: true },
	itemStyle: { color: '#fff', opacity: 0.8 },
	lineStyle: { color: '#aaa', width: 1, opacity: 0.5 },
	emphasis: { label: { show: true } },
	focusNodeAdjacency: true,
	focusNodeAdjacencyOn: 'click',
	edgeSymbol: ['none', 'arrow'],
	edgeSymbolSize: 8
}

test('graphGL series is accepted by ECharts and EChart option types', () => {
	const option: EChartsOption = { series }
	const props: EChartProps = { series: [{ ...series }] }

	expectTypeOf(option.series).toEqualTypeOf<EChartsOption['series']>()
	expectTypeOf(props.series).toEqualTypeOf<EChartsOption['series']>()
})

test('graphGL options stay narrowly typed', () => {
	// @ts-expect-error echarts-gl only implements the forceAtlas2 layout
	const invalidLayout: GraphGLSeriesOption['layout'] = 'force'
	// @ts-expect-error forceAtlas2.GPU must be a boolean
	const invalidGPU: GraphGLForceAtlas2Option['GPU'] = 'yes'
	// @ts-expect-error unknown series types are not registered
	const invalidType: GraphGLSeriesOption = { type: 'graphGL3D' }

	void invalidLayout
	void invalidGPU
	void invalidType
})
