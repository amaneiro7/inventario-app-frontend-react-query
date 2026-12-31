import { lazy, Suspense } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { useLocationMonitoringFilter } from '@/entities/locations/locationMonitoring/infra/hook/useLocationMonitoringFilters'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { PrimaryFilterSkeleton } from '@/widgets/tables/PrimaryFilterSkeleton'
import { MonitoringDisabledBanner } from '@/widgets/monitoring/Shared/ui/MonitoringDisabledBanner'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'

const LocationMonitoringSummary = lazy(() =>
	import('@/widgets/monitoring/MonitoringSummary/ui/LocationMonitoringSummary').then(m => ({
		default: m.LocationMonitoringSummary
	}))
)
const LocationMonitoringTabsContent = lazy(() =>
	import('@/widgets/monitoring/LocationMonitoring/ui/LocationMonitoringTabsContent').then(m => ({
		default: m.LocationMonitoringTabsContent
	}))
)

const MainLocationMonitoringFilter = lazy(() =>
	import('@/widgets/monitoring/LocationMonitoring/ui/MainLocationMonitoringFilter').then(m => ({
		default: m.MainLocationMonitoringFilter
	}))
)
const GlobalUptimeDashboard = lazy(() =>
	import('@/widgets/monitoring/GlobalUptimeDashboard').then(m => ({
		default: m.GlobalUptimeDashboard
	}))
)

export default function MonitoringLocation() {
	const { cleanFilters: _cleanFilters, handlePageSize, handlePageClick, handleSort, handleChange, handleMultipleChange: _handleMultipleChange, applySavedFilters: _applySavedFilters, ...query } =
		useLocationMonitoringFilter()
	return (
		<>
			<MonitoringDisabledBanner scope="location" />
			<ErrorBoundary
				fallbackMessage="Los datos totales no están disponibles."
					fallbackVariant="compact"
			>
				<LocationMonitoringSummary query={query} />
			</ErrorBoundary>
			<DetailsBoxWrapper data-tour="monitoring-filters">
				<ErrorBoundary
					fallbackMessage="No se pudieron cargar los filtros."
					fallbackVariant="default"
				>
					<CollapsableBoxWrapper title="Filtros de búsqueda" isDefaultOpen>
						<Suspense fallback={<PrimaryFilterSkeleton inputQuantity={8} />}>
							<FilterSection>
								<MainLocationMonitoringFilter
									subnet={query.subnet}
									status={query.status}
									locationId={query.locationId}
									typeOfSiteId={query.typeOfSiteId}
									cityId={query.cityId}
									stateId={query.stateId}
									regionId={query.regionId}
									siteId={query.siteId}
									administrativeRegionId={query.administrativeRegionId}
									handleChange={handleChange}
								/>
							</FilterSection>
						</Suspense>
					</CollapsableBoxWrapper>
				</ErrorBoundary>
			</DetailsBoxWrapper>

			<Tabs defaultValue="chart">
				{/* <DetailsBoxWrapper> */}
				<TabsList
					data-tour="monitoring-tabs"
					className="grid h-auto w-full grid-cols-2 sm:w-fit sm:grid-cols-4"
				>
					<TabsTrigger bgColor="darkBlue" value="chart">
						Gráficos
					</TabsTrigger>
					<TabsTrigger bgColor="darkBlue" value="table">
						Tabla
					</TabsTrigger>
					<TabsTrigger bgColor="darkBlue" value="map">
						Mapa
					</TabsTrigger>
					<TabsTrigger bgColor="darkBlue" value="uptime">
						Uptime Global
					</TabsTrigger>
				</TabsList>
				{/* </DetailsBoxWrapper> */}
				<LocationMonitoringTabsContent
					query={query}
					handleSort={handleSort}
					handleChange={handleChange}
					handlePageClick={handlePageClick}
					handlePageSize={handlePageSize}
				/>
				<TabsContent value="uptime">
					<Suspense fallback={null}>
						<GlobalUptimeDashboard scope="locations" />
					</Suspense>
				</TabsContent>
			</Tabs>
		</>
	)
}
