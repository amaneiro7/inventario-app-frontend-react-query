import { lazy, Suspense, useRef } from 'react'
import { useGetAllNetworkDevices } from '@/entities/devices/devices/infra/hook/useGetAllNetworkDevices'
import { useNetworkFilter } from '@/entities/devices/devices/infra/hook/useNetworkFilters'
import { ComputerPrimaryFilter } from '@/features/computer-filter/ui/ComputerPrimaryFilter'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { useDownloadExcelService } from '@/shared/lib/hooks/useDownloadExcelService'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { FilterSection } from '@/shared/ui/FilterSection'
import { DeviceCategoryTabs } from '@/widgets/DeviceCategoryTabs'
import { DeviceListHeaderActions } from '@/widgets/DeviceCategoryTabs/DeviceListHeaderActions'
import { DeviceListTotalBadge } from '@/widgets/DeviceCategoryTabs/DeviceListTotalBadge'
import { type FilterAsideRef } from '@/widgets/FilterAside'
import { TableNetworkWrapper } from '@/widgets/tables/NetworkTable'

const FilterAside = lazy(() =>
	import('@/widgets/FilterAside').then(m => ({ default: m.FilterAside }))
)
const DevicePrimaryFilter = lazy(() =>
	import('@/features/device-filter/ui/DevicePrimaryFilter').then(m => ({
		default: m.DevicePrimaryFilter
	}))
)

export default function ListNetwork() {
	const filterAsideRef = useRef<FilterAsideRef>(null)
	const {
		query,
		cleanFilters,
		applySavedFilters,
		handlePageSize,
		handlePageClick,
		handleSort,
		handleChange,
		mainCategoryId
	} = useNetworkFilter()

	const { devices, isLoading: isTotalLoading } = useGetAllNetworkDevices(query)

	const { download, isDownloading } = useDownloadExcelService()

	const handleDownloadToExcel = async () => {
		await download({ source: 'network', query })
	}

	return (
		<>
			<DeviceCategoryTabs />
			<ErrorBoundary fallbackMessage="Error al cargar los filtros." fallbackVariant="default">
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Redes y Telecomunicaciones"
						titleBadge={
							<DeviceListTotalBadge
								total={devices?.info?.total}
								isLoading={isTotalLoading}
							/>
						}
						isDefaultOpen
						headerActions={
							<DeviceListHeaderActions
								onExportToExcel={handleDownloadToExcel}
								isDownloading={isDownloading}
							/>
						}
					>
						<FilterSection>
							<ComputerPrimaryFilter
								categoryId={query.categoryId}
								employeeId={query.employeeId}
								serial={query.serial}
								locationId={query.locationId}
								regionId={query.regionId}
								mainCategoryId={mainCategoryId}
								administrativeRegionId={query.administrativeRegionId}
								typeOfSiteId={query.typeOfSiteId}
								unidadId={query.unidadId}
								handleChange={handleChange}
							/>

							<Suspense fallback={null}>
								<FilterAside ref={filterAsideRef}>
									<DevicePrimaryFilter
										activo={query.activo}
										statusId={query.statusId}
										brandId={query.brandId}
										modelId={query.modelId}
										categoryId={query.categoryId}
										mainCategoryId={mainCategoryId}
										stateId={query.stateId}
										regionId={query.regionId}
										administrativeRegionId={query.administrativeRegionId}
										cityId={query.cityId}
										handleChange={handleChange}
									/>
								</FilterAside>
							</Suspense>
						</FilterSection>

						<ButtonSection
							handleClear={cleanFilters}
							filterButton
							handleFilter={() => filterAsideRef.current?.handleOpen()}
						/>
						<SavedFiltersBar
							scope="network"
							routePath="/list/network"
							query={query}
							onApply={applySavedFilters}
						/>
					</CollapsableBoxWrapper>
				</DetailsBoxWrapper>
			</ErrorBoundary>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar la tabla de datos."
				fallbackVariant="default"
			>
				<TableNetworkWrapper
					handlePageSize={handlePageSize}
					handlePageClick={handlePageClick}
					handleChange={handleChange}
					handleSort={handleSort}
					query={query}
				/>
			</ErrorBoundary>
		</>
	)
}
