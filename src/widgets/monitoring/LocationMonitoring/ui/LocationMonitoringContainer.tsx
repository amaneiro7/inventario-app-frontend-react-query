import { lazy, memo, Suspense, useMemo } from 'react'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'
import { TypeOfSiteTabNav } from '@/features/type-of-site-tab-nav/ui/TypeOfSiteTabNav'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { LocationMonitoringGetByCriteria } from '@/entities/locations/locationMonitoring/application/LocationMonitoringGetByCriteria'
import { LocationMonitoringTableLoading } from './LocationMonitoringTableLoading'
import { type LocationMonitoring } from '@/entities/locations/locationMonitoring/domain/dto/LocationMonitoring.dto'
import { type Response } from '@/entities/shared/domain/methods/Response'
import { type LocationMonitoringFilters } from '@/entities/locations/locationMonitoring/application/createLocationMonitoringQueryParams'

const LOCATION_MONITORING_TABLE_DEFAULT_WIDTHS = {
	status: 112,
	name: 240,
	subnet: 144,
	stateId: 144,
	lastSuccess: 135,
	lastFailed: 145,
	lastScan: 135
} as const

interface LocationMonitoringContainerProps {
	query: LocationMonitoringFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
	locationMonitorings: Response<LocationMonitoring> | undefined
	isError: boolean
	isLoading: boolean
	isFetching?: boolean
	isPlaceholderData?: boolean
}

const TableLocationMonitoring = lazy(() =>
	import('@/widgets/monitoring/LocationMonitoring/ui/TableLocationMonitoring').then(m => ({
		default: m.TableLocationMonitoring
	}))
)

export const LocationMonitoringContainer = memo(
	({
		query,
		locationMonitorings,
		isError,
		isLoading,
		isFetching,
		isPlaceholderData,
		handleSort,
		handleChange,
		handlePageSize,
		handlePageClick
	}: LocationMonitoringContainerProps) => {
		const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
			storageKey: 'location-monitoring-table-column-widths-v1',
			defaultWidths: LOCATION_MONITORING_TABLE_DEFAULT_WIDTHS
		})

		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)

		const SkeletonFallback = useMemo(() => {
			return Array.from({
				length: query.pageSize ?? LocationMonitoringGetByCriteria.defaultPageSize
			}).map((_, index) => <LocationMonitoringTableLoading key={`loader-${index}`} />)
		}, [query.pageSize])
		return (
			<>
				<TablePageWrapper>
					<TabsNav
						isLoading={isLoading}
						isFetching={isRefreshing}
						total={locationMonitorings?.info?.total}
						pageSize={query.pageSize}
						pageNumber={query.pageNumber}
						defaultPageSize={LocationMonitoringGetByCriteria.defaultPageSize}
						actions={
							<TableResetWidthsButton
								visible={hasCustomWidths}
								onReset={resetAllWidths}
							/>
						}
					>
						<TypeOfSiteTabNav
							handleChange={handleChange}
							value={query.typeOfSiteId}
							omit={['ALMACEN']}
						/>
					</TabsNav>
					<TableScrollContainer
						isFetching={isRefreshing}
						isStaleData={isStaleData}
						className="rounded-e-lg rounded-b-lg"
					>
						<Table resizable isFetching={isStaleData}>
							<TableHeader>
								<TableRow>
									<TableHead
										aria-colindex={1}
										{...getResizeProps('status', 'Estatus')}
										size="small"
										isTab
									>
										Estatus
									</TableHead>
									<TableHead
										aria-colindex={2}
										{...getResizeProps('name', 'Nombre del sitio')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="name"
										size="xxLarge"
										isTab
									>
										Nombre del sitio
									</TableHead>
									<TableHead
										aria-colindex={3}
										{...getResizeProps('subnet', 'Dirección IP')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="subnet"
										size="medium"
										isTab
										className="@t-sm:table-cell hidden"
									>
										Dirección IP
									</TableHead>
									<TableHead
										aria-colindex={4}
										{...getResizeProps('stateId', 'Estado')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="stateId"
										size="medium"
										isTab
										className="@t-1md:table-cell hidden"
									>
										Estado
									</TableHead>
									<TableHead
										aria-colindex={5}
										{...getResizeProps('lastSuccess', 'Última Conexión')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="lastSuccess"
										size="small"
										isTab
										className="@t-lg:table-cell hidden"
									>
										Última Conexión
									</TableHead>
									<TableHead
										aria-colindex={6}
										{...getResizeProps('lastFailed', 'Última Desconexión')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="lastFailed"
										size="small"
										isTab
										className="@t-xl:table-cell hidden"
									>
										Última Desconexión
									</TableHead>
									<TableHead
										aria-colindex={7}
										{...getResizeProps('lastScan', 'Último escaneo')}
										handleSort={eventManager(handleSort)}
										orderBy={query.orderBy}
										orderType={query.orderType}
										orderByField="lastScan"
										size="small"
										isTab
										className="@t-1xl:table-cell hidden"
									>
										Último escaneo
									</TableHead>

									<TableHead aria-colindex={8} isTab stickyRight size="xSmall" width={64}>
										<span className="sr-only">Acciones</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<>
									{isLoading && SkeletonFallback}
									{locationMonitorings !== undefined && (
										<Suspense fallback={SkeletonFallback}>
											<TableLocationMonitoring
												isError={isError}
												locations={locationMonitorings.data}
											/>
										</Suspense>
									)}
								</>
							</TableBody>
						</Table>
					</TableScrollContainer>
				</TablePageWrapper>
				{locationMonitorings && !isLoading && !isError && (
					<PaginationBar
						registerOptions={LocationMonitoringGetByCriteria.pageSizeOptions}
						totalPages={locationMonitorings?.info?.totalPage}
						total={locationMonitorings?.info?.total}
						currentPage={locationMonitorings?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</>
		)
	},
	(prevProps, nextProps) =>
		prevProps.query === nextProps.query &&
		prevProps.handleSort === nextProps.handleSort &&
		prevProps.handleChange === nextProps.handleChange &&
		prevProps.handlePageSize === nextProps.handlePageSize &&
		prevProps.handlePageClick === nextProps.handlePageClick &&
		prevProps.isLoading === nextProps.isLoading &&
		prevProps.isError === nextProps.isError &&
		prevProps.locationMonitorings === nextProps.locationMonitorings
)

LocationMonitoringContainer.displayName = 'LocationMonitoringContainer'
