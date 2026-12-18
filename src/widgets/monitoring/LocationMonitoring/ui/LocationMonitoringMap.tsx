import { memo } from 'react'
import { cn } from '@/shared/lib/utils'
import { LocationMonitoringGetByCriteria } from '@/entities/locations/locationMonitoring/application/LocationMonitoringGetByCriteria'
import { LocationMonitoringStatuses } from '@/entities/locations/locationMonitoring/domain/value-object/LocationMonitoringStatus'
import { Icon } from '@/shared/ui/icon/Icon'
import { MonitoringMapSkeleton } from '../../Shared/ui/MonitoringMapSkeleton'
import Typography from '@/shared/ui/Typography'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { type LocationMonitoringFilters } from '@/entities/locations/locationMonitoring/application/createLocationMonitoringQueryParams'
import { type LocationMonitoring } from '@/entities/locations/locationMonitoring/domain/dto/LocationMonitoring.dto'
import { type Response } from '@/entities/shared/domain/methods/Response'

interface LocationMonitoringMapProps {
	pageSize: LocationMonitoringFilters['pageSize']
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	locationMonitorings: Response<LocationMonitoring> | undefined
	isError: boolean
	isLoading: boolean
	isFetching: boolean // Add isFetching to props if it's available from useQuery
}

export const LocationMonitoringMap = memo(
	({
		locationMonitorings,
		isError,
		isLoading,
		isFetching,
		pageSize,
		handlePageSize,
		handlePageClick
	}: LocationMonitoringMapProps) => {
		if (isError) {
			return (
				<div className="text-rojo-600 text-center font-medium">
					<p>No se pudo cargar la información de monitoreo.</p>
					<p>Por favor, intenta de nuevo más tarde.</p>
					{/* Optional: Add a button to retry if you have a refetch function */}
				</div>
			)
		}

		if (isLoading) {
			return <MonitoringMapSkeleton pageSize={pageSize} />
		}

		if (!isLoading && locationMonitorings?.data.length === 0) {
			return (
				<output className="col-span-full block py-8 text-center text-gray-500 dark:text-slate-400">
					<p>No se encontraron equipos para los filtros aplicados.</p>
					<p>Intenta ajustar los filtros o revisa si hay dispositivos registrados.</p>
				</output>
			)
		}

		return (
			<>
				{/* Simplified visual representation of locations in a location */}
				<div className="grid grid-cols-3 gap-4 overflow-y-auto pr-2 pb-16 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
					{// Render actual location cards
					locationMonitorings?.data.map(location => (
						<div
							key={location.id}
							className={cn(
								`relative flex min-h-24 flex-col items-center justify-center rounded-md border p-2`,
								{
									'border-green-300 bg-green-50 dark:border-emerald-800/70 dark:bg-emerald-950/40':
										location.status === LocationMonitoringStatuses.ONLINE,
									'border-red-300 bg-red-50 dark:border-rose-800/70 dark:bg-rose-950/40':
										location.status === LocationMonitoringStatuses.OFFLINE // Use OFFLINE for clarity
								}
							)}
							aria-label={`Estado del equipo ${location.name}: ${location.status === LocationMonitoringStatuses.ONLINE ? 'Activo' : 'Inactivo'}`}
						>
							{location.status === LocationMonitoringStatuses.ONLINE ? (
								<Icon
									name="wifi"
									className="text-verde-500 mb-1 h-6 w-6"
									aria-hidden="true"
								/>
							) : (
								<Icon
									name="wifiOff"
									className="text-rojo-500 mb-1 h-6 w-6"
									aria-hidden="true"
								/>
							)}
							<Typography
								variant="span"
								align="center"
								weight="medium"
								option="tiny"
								className="w-full truncate"
							>
								{location.name}
							</Typography>
							<Typography
								variant="span"
								align="center"
								weight="medium"
								option="tiny"
								className="text-muted-foreground w-full truncate text-[10px]"
							>
								{location.subnet}
							</Typography>
						</div>
					))}

					{locationMonitorings?.data?.length === 0 ? (
						<div className="text-muted-foreground col-span-full py-8 text-center">
							No hay equipos en esta ubicación
						</div>
					) : null}
				</div>

				{/* Legend for status colors */}
				<div className="absolute right-4 bottom-4 flex flex-col gap-0.5">
					{isFetching && (
						<Typography variant="span" option="tiny" color="gris">
							Actualizando...
						</Typography>
					)}
					<div className="flex items-center gap-4 text-xs">
						<div className="flex items-center gap-1">
							<div className="h-3 w-3 rounded-full bg-green-500"></div>
							<Typography variant="span" option="tiny">
								Activo
							</Typography>
						</div>
						<div className="flex items-center gap-1">
							<div className="h-3 w-3 rounded-full bg-red-500"></div>
							<Typography variant="span" option="tiny">
								Inactivo
							</Typography>
						</div>
					</div>
				</div>

				{/* Pagination Bar */}
				{locationMonitorings && !isLoading && !isError && (
					<div className="mt-4 flex w-full justify-center">
						{/* Centered pagination */}
						<PaginationBar
							registerOptions={LocationMonitoringGetByCriteria.pageSizeOptions}
							totalPages={locationMonitorings?.info?.totalPage}
							total={locationMonitorings?.info?.total}
							currentPage={locationMonitorings?.info?.page}
							pageSize={pageSize}
							handlePageClick={handlePageClick}
							handlePageSize={handlePageSize}
						/>
					</div>
				)}
			</>
		)
	}
)
