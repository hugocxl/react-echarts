import type { GraphSeriesOption } from 'echarts'

// ECharts also allows plain values in `nodes`. `echarts-gl` only accepts node
// objects, so keep the object members of the union.
type GraphGLDataItem = Extract<
	NonNullable<GraphSeriesOption['nodes']>[number],
	object
>

/** A node accepted by a `graphGL` series. */
export type GraphGLNodeOption = GraphGLDataItem

/** A link accepted by a `graphGL` series. */
export type GraphGLLinkOption = NonNullable<GraphSeriesOption['links']>[number]

/** A category accepted by a `graphGL` series. */
export type GraphGLCategoryOption = NonNullable<
	GraphSeriesOption['categories']
>[number]

/**
 * Options of the ForceAtlas2 layout used by `graphGL` series.
 *
 * Option names mirror `echarts-gl`, including its `jitterTolerence` spelling.
 * @see https://github.com/ecomfe/echarts-gl/blob/master/src/chart/graphGL/GraphGLSeries.js
 */
export interface GraphGLForceAtlas2Option {
	/** Whether to run the layout on the GPU. */
	GPU?: boolean
	/** Number of layout iterations performed per update. */
	steps?: number
	/** Maximum number of layout iterations. */
	maxSteps?: number
	/** Enable Barnes-Hut optimization. Only used by the CPU layout. */
	barnesHutOptimize?: boolean
	/** Scale repulsion by node degree. */
	repulsionByDegree?: boolean
	/** Use the lin-log mode. */
	linLogMode?: boolean
	/** Let gravity grow with the distance from the gravity center. */
	strongGravityMode?: boolean
	/** Strength of the gravity. */
	gravity?: number
	/**
	 * Position of the gravity center. Defaults to the center of the initial
	 * node positions.
	 */
	gravityCenter?: [number, number] | null
	/** Scaling factor of the layout. */
	scaling?: number
	/** Influence of the edge weight. */
	edgeWeightInfluence?: number
	/**
	 * Range mapped from link `value`, or a single weight used for every link.
	 */
	edgeWeight?: number | [number, number]
	/**
	 * Range mapped from node `value`, or a single weight used for every node.
	 */
	nodeWeight?: number | [number, number]
	/** Tolerance used to decide when the layout has converged. */
	jitterTolerence?: number
	/** Prevent nodes from overlapping. */
	preventOverlap?: boolean
	/** Dissuade hubs from being attracted. */
	dissuadeHubs?: boolean
}

/**
 * Option of a `graphGL` series rendered by the `echarts-gl` extension.
 *
 * `echarts-gl` does not ship TypeScript declarations, so the options it reads at
 * runtime are described here. Graph data, style and label fields reuse
 * ECharts' own `GraphSeriesOption` types.
 * @see https://github.com/ecomfe/echarts-gl/blob/master/src/chart/graphGL/GraphGLSeries.js
 */
export interface GraphGLSeriesOption
	extends Pick<
		GraphSeriesOption,
		| 'label'
		| 'itemStyle'
		| 'lineStyle'
		| 'emphasis'
		| 'symbol'
		| 'symbolSize'
		| 'edgeSymbol'
		| 'edgeSymbolSize'
		| 'roam'
		| 'center'
		| 'zoom'
		| 'left'
		| 'top'
		| 'right'
		| 'bottom'
		| 'width'
		| 'height'
	> {
	type: 'graphGL'
	name?: string
	zlevel?: number
	z?: number
	legendHoverLink?: boolean
	animation?: boolean
	/** `echarts-gl` currently only implements the `forceAtlas2` layout. */
	layout?: 'forceAtlas2'
	forceAtlas2?: GraphGLForceAtlas2Option
	/** Highlight the hovered node and its neighbours. */
	focusNodeAdjacency?: boolean
	focusNodeAdjacencyOn?: 'mouseover' | 'click'
	/** View offset, used together with `roam` and `zoom`. */
	offset?: [number, number]
	/** Nodes of the graph. */
	data?: GraphGLNodeOption[]
	/** Nodes of the graph. Alias of `data`. */
	nodes?: GraphGLNodeOption[]
	/** Links between nodes. */
	links?: GraphGLLinkOption[]
	/** Links between nodes. Alias of `links`. */
	edges?: GraphGLLinkOption[]
	categories?: GraphGLCategoryOption[]
}

// `echarts-gl` registers the `graphGL` series at runtime. ECharts exposes
// `RegisteredSeriesOption` for this kind of declaration merging, so the new
// series also becomes available in `EChartsOption['series']` and therefore in
// `EChart` and `useECharts` props.
declare module 'echarts/types/dist/echarts' {
	interface RegisteredSeriesOption {
		graphGL: GraphGLSeriesOption
	}
}
