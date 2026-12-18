import { memo, lazy } from 'react'
import type { StateData } from '../Model/useMapChart'
import type { GeoJsonObject } from 'geojson'
import {
	Tooltip,
	TooltipContent,
	TooltipPortal,
	TooltipProvider,
	TooltipTrigger
} from '@/shared/ui/Tooltip' // Adjust path if needed
import { MapLegend } from './MapLegend'
import { MapLegendTotal } from './MapLegendTotal'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'

const ComposableMap = lazy(() =>
	import('react-simple-maps').then(m => ({ default: m.ComposableMap }))
)
const Geographies = lazy(() => import('react-simple-maps').then(m => ({ default: m.Geographies })))
const Geography = lazy(() => import('react-simple-maps').then(m => ({ default: m.Geography })))

interface VenezuelaMapProps {
	venezuelaGeo: GeoJsonObject // The TopoJSON/GeoJSON data
	processedStateData: Record<string, StateData>
	getColor: (stateName: string) => string
	handleStateClick: (stateName: string) => void
}

export const VenezuelaMap = memo(
	({ venezuelaGeo, processedStateData, getColor, handleStateClick }: VenezuelaMapProps) => {
		const MAP_CENTER: [number, number] = [-66.59, 5.8]
		const MAP_SCALE = 2500

		return (
			<div className="border-border relative h-full w-full overflow-hidden rounded-lg border bg-slate-100 shadow-xl dark:bg-slate-900/70">
				<ErrorBoundary
					fallback={({ onReset }) => (
						<WidgetErrorFallback
							onReset={onReset}
							variant="default"
							message="Error al cargar el mapa de Venezuela."
						/>
					)}
				>
					<ComposableMap
						projection="geoMercator"
						// Mapa SVG interactivo
						// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
						role="img"
						aria-label="Mapa interactivo de Venezuela mostrando el estado de equipos por estado"
						projectionConfig={{
							scale: MAP_SCALE,
							center: MAP_CENTER
						}}
					>
						<Geographies geography={venezuelaGeo}>
							{({ geographies }) =>
								geographies.map(geo => {
									const stateName = geo?.properties?.NAME_1 // Ensure this matches your GeoJSON
									const stateStats = processedStateData[stateName]
									const percentage = stateStats?.percentage
									const onlineCount = stateStats?.onlineCount
									const offlineCount = stateStats?.offlineCount
									const totalCount = stateStats?.total

									// Improved display format for tooltip content
									const displayPercentage =
										percentage !== undefined && percentage !== -1
											? `${percentage.toFixed(0)}%`
											: percentage === -1
												? '0 equipos'
												: 'Sin datos' // Handle 'Sin datos' for missing states

									return (
										<TooltipProvider key={geo.rsmKey}>
											<Tooltip>
												<TooltipTrigger asChild>
													<Geography
														geography={geo}
														fill={getColor(stateName)}
														stroke="#FFFFFF"
														strokeWidth={0.5}
														className="outline-none hover:stroke-black hover:stroke-1 hover:outline-0"
														onClick={() => handleStateClick(stateName)}
													/>
												</TooltipTrigger>
												<TooltipPortal>
													<TooltipContent
														className="border-border bg-popover text-popover-foreground rounded-lg border px-3 py-1.5 text-sm shadow-lg"
														sideOffset={5}
													>
														<div className="font-semibold">
															{stateName}
														</div>
														<div>
															Porcentaje Online: {displayPercentage}
														</div>
														{onlineCount !== undefined && (
															<div>Online: {onlineCount}</div>
														)}
														{offlineCount !== undefined && (
															<div>Offline: {offlineCount}</div>
														)}
														{totalCount !== undefined && (
															<div>Total: {totalCount}</div>
														)}
														{/* {`${stateName}: ${displayPercentage}`} */}
													</TooltipContent>
												</TooltipPortal>
											</Tooltip>
										</TooltipProvider>
									)
								})
							}
						</Geographies>
					</ComposableMap>
				</ErrorBoundary>

				<MapLegendTotal />
				<MapLegend />
			</div>
		)
	}
)

VenezuelaMap.displayName = 'VenezuelaMap'
