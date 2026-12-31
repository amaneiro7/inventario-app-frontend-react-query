import { lazy, Suspense } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { useDeviceMonitoringFilter } from '@/entities/devices/deviceMonitoring/infra/hook/useDeviceMonitoringFilters'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { MonitoringDisabledBanner } from '@/widgets/monitoring/Shared/ui/MonitoringDisabledBanner'
import { PrimaryFilterSkeleton } from '@/widgets/tables/PrimaryFilterSkeleton'

const MainDeviceMonitoringFilter = lazy(() =>
	import('@/widgets/monitoring/DeviceMonitoring/ui/MainDeviceMonitoringFilter').then(m => ({
		default: m.MainDeviceMonitoringFilter
	}))
)
const DeviceMonitoringSummary = lazy(() =>
	import('@/widgets/monitoring/MonitoringSummary/ui/DeviceMonitoringSummary').then(m => ({
		default: m.DeviceMonitoringSummary
	}))
)
const DeviceMonitoringTabsContent = lazy(() =>
	import('@/widgets/monitoring/DeviceMonitoring/ui/DeviceMonitoringTabsContent').then(m => ({
		default: m.DeviceMonitoringTabsContent
	}))
)
const GlobalUptimeDashboard = lazy(() =>
	import('@/widgets/monitoring/GlobalUptimeDashboard').then(m => ({
		default: m.GlobalUptimeDashboard
	}))
)

export default function MonitoringDevice() {
	const { cleanFilters: _cleanFilters, handlePageSize, handlePageClick, handleSort, handleChange, handleMultipleChange: _handleMultipleChange, applySavedFilters: _applySavedFilters, ...query } =
		useDeviceMonitoringFilter()
	return (
		<>
			<MonitoringDisabledBanner scope="device" />
			<ErrorBoundary
				fallbackMessage="Los datos Totales no estan disponibles."
					fallbackVariant="compact"
			>
				<DeviceMonitoringSummary query={query} />
			</ErrorBoundary>
			<DetailsBoxWrapper data-tour="monitoring-filters">
				<ErrorBoundary
					fallbackMessage="No se pudieron cargar los filtros."
					fallbackVariant="default"
				>
					<CollapsableBoxWrapper title="Filtros de búsqueda" isDefaultOpen>
						<Suspense fallback={<PrimaryFilterSkeleton inputQuantity={9} />}>
							<FilterSection>
								<MainDeviceMonitoringFilter
									ipAddress={query.ipAddress}
									status={query.status}
									computerName={query.computerName}
									locationId={query.locationId}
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
				<DeviceMonitoringTabsContent
					query={query}
					handleSort={handleSort}
					handleChange={handleChange}
					handlePageClick={handlePageClick}
					handlePageSize={handlePageSize}
				/>
				<TabsContent value="uptime">
					<Suspense fallback={null}>
						<GlobalUptimeDashboard scope="devices" />
					</Suspense>
				</TabsContent>
			</Tabs>
		</>
	)
}
