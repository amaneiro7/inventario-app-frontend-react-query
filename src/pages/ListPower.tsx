import { lazy, Suspense, useRef } from 'react'
import { useGetAllPowerDevices } from '@/entities/devices/devices/infra/hook/useGetAllPowerDevices'
import { usePowerFilter } from '@/entities/devices/devices/infra/hook/usePowerFilters'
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
import { TablePowerWrapper } from '@/widgets/tables/PowerTable'

const FilterAside = lazy(() =>
	import('@/widgets/FilterAside').then(m => ({ default: m.FilterAside }))
)
const DevicePrimaryFilter = lazy(() =>
	import('@/features/device-filter/ui/DevicePrimaryFilter').then(m => ({
		default: m.DevicePrimaryFilter
	}))
)

export default function ListPower() {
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
	} = usePowerFilter()

	const { devices, isLoading: isTotalLoading } = useGetAllPowerDevices(query)

	const { download, isDownloading } = useDownloadExcelService()

	const handleDownloadToExcel = async () => {
		await download({ source: 'power', query })
	}

	return (
		<>
			<DeviceCategoryTabs />
			<ErrorBoundary fallbackMessage="Error al cargar los filtros." fallbackVariant="default">
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Energía y Respaldo (UPS)"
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
							scope="power"
							routePath="/list/power"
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
				<TablePowerWrapper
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
