import { lazy, Suspense, useRef } from 'react'
import { useComputerFilter } from '@/entities/devices/devices/infra/hook/useComputerFilters'
import { useDownloadExcelService } from '@/shared/lib/hooks/useDownloadExcelService'
//components
import { TableWrapper } from '@/widgets/tables/ComputerTable/ComputerTable'
import { ComputerOrderByCombobox } from '@/entities/devices/devices/infra/ui/ComputerOrderByComboBox'
import { ComputerPrimaryFilter } from '@/features/computer-filter/ui/ComputerPrimaryFilter'
// Types
import { type FilterAsideRef } from '@/widgets/FilterAside'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { useGetAllComputerDevices } from '@/entities/devices/devices/infra/hook/useGetAllComputerDevices'
import { DeviceCategoryTabs } from '@/widgets/DeviceCategoryTabs'
import { DeviceListHeaderActions } from '@/widgets/DeviceCategoryTabs/DeviceListHeaderActions'
import { DeviceListTotalBadge } from '@/widgets/DeviceCategoryTabs/DeviceListTotalBadge'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'

const FilterAside = lazy(() =>
	import('@/widgets/FilterAside').then(m => ({ default: m.FilterAside }))
)

const DevicePrimaryFilter = lazy(() =>
	import('@/features/device-filter/ui/DevicePrimaryFilter').then(m => ({
		default: m.DevicePrimaryFilter
	}))
)
const OtherComputerFilter = lazy(() =>
	import('@/features/device-filter/ui/OtherComputerFilter').then(m => ({
		default: m.OtherComputerFilter
	}))
)

export default function ListComputer() {
	const filterAsideRef = useRef<FilterAsideRef>(null)
	const {
		cleanFilters,
		applySavedFilters,
		handlePageSize,
		handlePageClick,
		handleSort,
		handleChange,
		handleMultipleChange: _handleMultipleChange,
		mainCategoryId,
		...query
	} = useComputerFilter()

	const { devices, isLoading: isTotalLoading } = useGetAllComputerDevices({ query })
	const { download, isDownloading } = useDownloadExcelService()

	const handleDownloadToExcel = async () => {
		await download({ source: 'computer', query })
	}

	return (
		<>
			<DeviceCategoryTabs />
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Equipos de computación"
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
								cityId={query.cityId}
								stateId={query.stateId}
								regionId={query.regionId}
								administrativeRegionId={query.administrativeRegionId}
								mainCategoryId={mainCategoryId}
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
										mainCategoryId={mainCategoryId}
										categoryId={query.categoryId}
										stateId={query.stateId}
										regionId={query.regionId}
										administrativeRegionId={query.administrativeRegionId}
										cityId={query.cityId}
										cargoId={query.cargoId}
										unidadId={query.unidadId}
										handleChange={handleChange}
									/>

									<OtherComputerFilter
										handleChange={handleChange}
										ipAddress={query.ipAddress}
										memoryRamCapacity={query.memoryRamCapacity}
										memoryRamCapacityOperator={
											query.memoryRamCapacityOperator
										}
										hardDriveCapacity={query.hardDriveCapacity}
										hardDriveCapacityOperator={
											query.hardDriveCapacityOperator
										}
										computerName={query.computerName}
										memoryRamTypeId={query.memoryRamTypeId}
										operatingSystemId={query.operatingSystemId}
										operatingSystem={query.operatingSystem}
										operatingSystemArqId={query.operatingSystemArqId}
										hardDriveTypeId={query.hardDriveTypeId}
										processor={query.processor}
									/>
								</FilterAside>
							</Suspense>
						</FilterSection>

						<ButtonSection
							filterButton
							handleClear={cleanFilters}
							handleFilter={() => filterAsideRef.current?.handleOpen()}
						>
							<ComputerOrderByCombobox
								handleSort={handleSort}
								orderBy={query.orderBy}
								orderType={query.orderType}
								name="orderBy"
							/>
						</ButtonSection>
						<SavedFiltersBar
							scope="computer"
							routePath="/list/computer"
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
				<TableWrapper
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
