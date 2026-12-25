import { memo, useState } from 'react'
import { LocationGetByCriteria } from '@/entities/locations/locations/application/LocationGetByCriteria'
import { type LocationFilters } from '@/entities/locations/locations/application/CreateLocationQueryParams'
import { useGetAllLocations } from '@/entities/locations/locations/infra/hook/useGetAllLocation'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { LocationCardsView } from './LocationCardsView'
import { LocationTableView } from './LocationTableView'
import { type LocationViewMode, LocationViewToolbar } from './LocationViewToolbar'

const VIEW_MODE_STORAGE_KEY = 'inventory-location-view-mode'

function readInitialViewMode(): LocationViewMode {
	try {
		const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY)
		return saved === 'table' ? 'table' : 'cards'
	} catch {
		return 'cards'
	}
}

interface LocationDataWrapperProps {
	query: LocationFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

export const LocationDataWrapper = memo(
	({ query, handlePageClick, handlePageSize, handleSort }: LocationDataWrapperProps) => {
		const [viewMode, setViewMode] = useState<LocationViewMode>(readInitialViewMode)

		const { data: locations, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllLocations(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const showSkeletons = isLoading && !locations?.data
		const displayLocations = locations?.data ?? []
		const skeletonCount = query.pageSize ?? 10

		const handleViewModeChange = (nextMode: LocationViewMode) => {
			setViewMode(nextMode)
			try {
				window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, nextMode)
			} catch {
				// Ignorar si localStorage no está disponible
			}
		}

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

				<TabsNav
					isLoading={isLoading}
					isFetching={isRefreshing}
					total={locations?.info?.total}
					pageSize={query.pageSize}
					pageNumber={query.pageNumber}
					defaultPageSize={LocationGetByCriteria.defaultPageSize}
					actions={
						<LocationViewToolbar
							viewMode={viewMode}
							orderBy={query.orderBy}
							orderType={query.orderType}
							onViewModeChange={handleViewModeChange}
							onSort={handleSort}
						/>
					}
				/>

				<div className="relative w-full">
					{isRefreshing && viewMode === 'cards' && (
						<output
							aria-live="polite"
							className="bg-azul/15 dark:bg-azul-400/20 pointer-events-none absolute inset-x-0 top-0 z-30 block h-[3px] overflow-hidden rounded-t"
						>
							<div className="table-progress-bar bg-azul dark:bg-azul-400 h-full w-1/3 rounded-full" />
							<span className="sr-only">Buscando resultados...</span>
						</output>
					)}

					{viewMode === 'table' ? (
						<LocationTableView
							locations={displayLocations}
							showSkeletons={showSkeletons}
							skeletonCount={skeletonCount}
							isRefreshing={isRefreshing}
							isStaleData={isStaleData}
							orderBy={query.orderBy}
							orderType={query.orderType}
							handleSort={handleSort}
						/>
					) : (
						<LocationCardsView
							locations={displayLocations}
							showSkeletons={showSkeletons}
							skeletonCount={skeletonCount}
							isStaleData={isStaleData}
						/>
					)}
				</div>
			</>
		)
	}
)
