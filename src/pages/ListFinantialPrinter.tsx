import { lazy, Suspense, useRef } from 'react'
import { useDownloadExcelService } from '@/shared/lib/hooks/useDownloadExcelService'
import { useFinantialPrinterFilter } from '@/entities/devices/devices/infra/hook/useFinantialPrinterFilters'
import { type FilterAsideRef } from '@/widgets/FilterAside'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { useGetAllFinantialPrinterDevices } from '@/entities/devices/devices/infra/hook/useGetAllFinantialPrinterDevices'
import { DeviceCategoryTabs } from '@/widgets/DeviceCategoryTabs'
import { DeviceListHeaderActions } from '@/widgets/DeviceCategoryTabs/DeviceListHeaderActions'
import { DeviceListTotalBadge } from '@/widgets/DeviceCategoryTabs/DeviceListTotalBadge'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { ComputerPrimaryFilter } from '@/features/computer-filter/ui/ComputerPrimaryFilter'
import { TableFinantialWrapper } from '@/widgets/tables/FinantialPrinterTable'

const FilterAside = lazy(() =>
	import('@/widgets/FilterAside').then(m => ({ default: m.FilterAside }))
)
const DevicePrimaryFilter = lazy(() =>
	import('@/features/device-filter/ui/DevicePrimaryFilter').then(m => ({
		default: m.DevicePrimaryFilter
	}))
)

export default function ListFinantialPrinter() {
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
	} = useFinantialPrinterFilter()

	const { devices, isLoading: isTotalLoading } = useGetAllFinantialPrinterDevices(query)

	const { download, isDownloading } = useDownloadExcelService()

	const handleDownloadToExcel = async () => {
		await download({ source: 'finantialPrinter', query })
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
						title="Impresoras financieras"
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
							scope="finantialPrinter"
							routePath="/list/finantialprinter"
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
				<TableFinantialWrapper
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
