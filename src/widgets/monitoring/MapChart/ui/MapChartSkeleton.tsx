import { memo } from 'react'

export const MapChartSkeleton = memo(() => (
	<div className="h-full w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
))
MapChartSkeleton.displayName = 'MapChartSkeleton'
