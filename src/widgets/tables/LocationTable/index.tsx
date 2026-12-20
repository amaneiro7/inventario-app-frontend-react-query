import { lazy, memo } from 'react'
import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { useGetAllLocations } from '@/entities/locations/locations/infra/hook/useGetAllLocation'
import { cn } from '@/shared/lib/utils'
import { LocationGetByCriteria } from '@/entities/locations/locations/application/LocationGetByCriteria'
import { LocationInfoBoxSkeleton } from '@/shared/ui/skeletons/SkeletonInfoBox'
import { LOCATION_STATUS_CONFIG } from './locationStatusConfig'
import { type LocationStatusByName } from '@/entities/locations/locationStatus/domain/entity/LocationStatusOptionsByName'
import { type LocationFilters } from '@/entities/locations/locations/application/CreateLocationQueryParams'

const InfoBox = lazy(() =>
	import('@/shared/ui/InfoBox/InfoBox').then(m => ({ default: m.InfoBox }))
)
const InfoBoxTitle = lazy(() =>
	import('@/shared/ui/InfoBox/InfoBoxTitle').then(m => ({ default: m.InfoBoxTitle }))
)
const InfoBoxText = lazy(() =>
	import('@/shared/ui/InfoBox/InfoBoxText').then(m => ({ default: m.InfoBoxText }))
)
const PaginationBar = lazy(() =>
	import('@/shared/ui/Pagination/PaginationBar').then(m => ({ default: m.PaginationBar }))
)
const TabsNav = lazy(() => import('@/shared/ui/Tabs/TabsNav').then(m => ({ default: m.TabsNav })))

interface LocationDataWrapperProps {
	query: LocationFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

export const LocationDataWrapper = memo(
	({ query, handlePageClick, handlePageSize }: LocationDataWrapperProps) => {
		const { data: locations, isError, isLoading } = useGetAllLocations(query)
		const showSkeletons = isLoading && !locations?.data
		const displayLocations = locations?.data ?? []
		const skeletonCount = query.pageSize ?? 10 // Show skeletons equal to page size or a default

		if (isError) {
			return (
				<div
					className="text-rojo-600 p-8 text-center font-medium text-pretty"
					role="alert"
					aria-live="assertive"
				>
					<p>¡Ups! No se pudo cargar la información de las ubicaciones.</p>
					<p>Por favor, verifica tu conexión o intenta de nuevo más tarde.</p>
				</div>
			)
		}

		return (
			<>
				{/* Pagination Bar - show only when data is loaded and not empty */}

				{locations && !isLoading && !isError && locations.info?.total > 0 && (
					<PaginationBar
						registerOptions={LocationGetByCriteria.pageSizeOptions}
						totalPages={locations?.info?.totalPage}
						total={locations?.info?.total}
						currentPage={locations?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
				{/* Tabs Navigation - assuming it's related to filtering/view options */}

				<TabsNav
					isLoading={isLoading}
					total={locations?.info?.total}
					pageSize={query.pageSize}
					pageNumber={query.pageNumber}
					defaultPageSize={LocationGetByCriteria.defaultPageSize}
				/>
				<section className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-8">
					{showSkeletons ? (
						// Render skeletons while loading
						Array.from({ length: skeletonCount }).map((_, index) => (
							<LocationInfoBoxSkeleton key={`location-skeleton-${index}`} />
						))
					) : displayLocations.length === 0 ? (
						<output className="text-muted-foreground col-span-full block py-8 text-center">
							<MapPin
								className="text-muted-foreground/70 mx-auto mb-4 h-12 w-12"
								aria-hidden="true"
							/>
							<p className="mb-2 text-lg font-semibold">
								No se encontraron ubicaciones.
							</p>
							<p>Intenta ajustar tus filtros o agrega nuevas ubicaciones.</p>
						</output>
					) : (
						displayLocations.map(location => {
							const statusName = location.locationStatus?.name || 'Desconocido'
							const statusConfig = LOCATION_STATUS_CONFIG[
								statusName as LocationStatusByName
							] || {
								colorClass:
									'bg-gray-50 border-gray-300 dark:bg-card dark:border-border', // Default if status is unknown
								textColorClass: 'text-gray-700 dark:text-slate-300',
								icon: MapPin, // Default icon
								displayName: statusName // Fallback name
							}
							const StatusIcon = statusConfig.icon // Component for the icon

							return (
								<InfoBox
									key={location.id}
									className={cn(
										statusConfig.colorClass // Apply status-specific background/border
									)}
								>
									<InfoBoxTitle
										title={location?.name}
										url={`/form/location/edit/${location?.id}`}
									/>
									<InfoBoxText desc="Tipo" text={location?.typeOfSite?.name} />
									<InfoBoxText
										desc="Estatus"
										text={
											<span
												className={cn(
													'inline-flex items-center gap-1',
													statusConfig.textColorClass
												)}
											>
												<StatusIcon
													className="h-4 w-4"
													aria-hidden="true"
												/>
												{statusConfig.displayName}
											</span>
										}
									/>
									<InfoBoxText
										className="flex-1 select-all"
										desc="Dirección"
										text={location?.site?.address}
									/>
									<InfoBoxText
										desc="Región Administrativa"
										text={
											location?.site?.city?.state?.region
												?.administrativeRegion?.name
										}
									/>
									<InfoBoxText
										desc="Región"
										text={location?.site?.city?.state?.region?.name}
									/>
									<InfoBoxText
										desc="Estado"
										text={location?.site?.city?.state?.name}
									/>
									<InfoBoxText desc="Ciudad" text={location?.site?.city?.name} />
									{location?.agencyClassification && (
										<InfoBoxText
											desc="Clasificación de la Agencia"
											text={location.agencyClassification}
										/>
									)}
									{location.ispLinks.length > 0 && (
										<InfoBoxText
											desc="Enlaces ISP"
											text={location.ispLinks
												.map(link => link.name)
												.join(', ')}
										/>
									)}

									<InfoBoxText desc="Subnet" text={location?.subnet ?? 'N/A'} />
									{location?.id && (
										<div className="mt-2 flex justify-end border-t border-black/10 pt-2 dark:border-white/10">
											<Link
												to={`/location/${encodeURIComponent(location.id)}`}
												className="text-azul dark:text-azul-300 text-xs font-semibold hover:underline"
											>
												Ver ficha completa
											</Link>
										</div>
									)}
								</InfoBox>
							)
						})
					)}
				</section>
			</>
		)
	}
)
