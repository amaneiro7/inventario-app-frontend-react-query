import { lazy, Suspense, useRef } from 'react'
import { usePartsFilter } from '@/entities/devices/devices/infra/hook/usePartsFilters'
import { useDownloadExcelService } from '@/shared/lib/hooks/useDownloadExcelService'
//components
import { PrimaryFilterSkeleton } from '@/widgets/tables/PrimaryFilterSkeleton'
import { ButtonSectionSkeleton } from '@/shared/ui/ButttonSection/ButtonSectionSkeleton'
import { TableSkeleton } from '@/widgets/tables/TableSkeleton'
// Types
import { type FilterAsideRef } from '@/widgets/FilterAside'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { useGetAllPartsDevices } from '@/entities/devices/devices/infra/hook/useGetAllPartsDevices'
import { DeviceCategoryTabs } from '@/widgets/DeviceCategoryTabs'
import { DeviceListHeaderActions } from '@/widgets/DeviceCategoryTabs/DeviceListHeaderActions'
import { DeviceListTotalBadge } from '@/widgets/DeviceCategoryTabs/DeviceListTotalBadge'

const DetailsBoxWrapper = lazy(() =>
	import('@/shared/ui/DetailsWrapper/DetailsBoxWrapper').then(m => ({
		default: m.DetailsBoxWrapper
	}))
)
const FilterSection = lazy(() =>
	import('@/shared/ui/FilterSection').then(m => ({ default: m.FilterSection }))
)
const ButtonSection = lazy(() =>
	import('@/shared/ui/ButttonSection/ButtonSection').then(m => ({ default: m.ButtonSection }))
)

const FilterAside = lazy(() =>
	import('@/widgets/FilterAside').then(m => ({ default: m.FilterAside }))
)

const ComputerPrimaryFilter = lazy(() =>
	import('@/features/computer-filter/ui/ComputerPrimaryFilter').then(m => ({
		default: m.ComputerPrimaryFilter
	}))
)

const DevicePrimaryFilter = lazy(() =>
	import('@/features/device-filter/ui/DevicePrimaryFilter').then(m => ({
		default: m.DevicePrimaryFilter
	}))
)
const TablePartsWrapper = lazy(() =>
	import('@/widgets/tables/PartsTable').then(m => ({
		default: m.TablePartsWrapper
	}))
)

export default function ListParts() {
	const filterAsideRef = useRef<FilterAsideRef>(null)
	const {
		cleanFilters,
		handlePageSize,
		handlePageClick,
		handleSort,
		handleChange,
		mainCategoryId,
		handleMultipleChange: _handleMultipleChange,
		...query
	} = usePartsFilter()

	const { devices, isLoading: isTotalLoading } = useGetAllPartsDevices(query)

	const { download, isDownloading } = useDownloadExcelService()

	const handleDownloadToExcel = async () => {
		await download({ source: 'parts', query })
	}

	return (
		<>
			<DeviceCategoryTabs />
			<ErrorBoundary
				fallback={({ onReset }) => (
					<WidgetErrorFallback
						onReset={onReset}
						variant="default"
						message="Error al cargar los filtros."
					/>
				)}
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Partes y piezas"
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
						<Suspense
							fallback={
								<>
									<PrimaryFilterSkeleton inputQuantity={7} />
									<ButtonSectionSkeleton />
								</>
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
										<Suspense>
											<DevicePrimaryFilter
												activo={query.activo}
												statusId={query.statusId}
												brandId={query.brandId}
												modelId={query.modelId}
												mainCategoryId={mainCategoryId}
												categoryId={query.categoryId}
												stateId={query.stateId}
												regionId={query.regionId}
												administrativeRegionId={
													query.administrativeRegionId
												}
												cityId={query.cityId}
												handleChange={handleChange}
											/>
										</Suspense>
									</FilterAside>
								</Suspense>
							</FilterSection>

							<ButtonSection
								handleClear={cleanFilters}
								filterButton
								handleFilter={() => filterAsideRef.current?.handleOpen()}
							/>
						</Suspense>
					</CollapsableBoxWrapper>
				</DetailsBoxWrapper>
			</ErrorBoundary>
			<ErrorBoundary
				fallback={({ onReset }) => (
					<WidgetErrorFallback
						onReset={onReset}
						variant="default"
						message="No se pudo cargar la tabla de datos."
					/>
				)}
			>
				<Suspense fallback={<TableSkeleton withTab />}>
					<TablePartsWrapper
						handlePageSize={handlePageSize}
						handlePageClick={handlePageClick}
						handleChange={handleChange}
						handleSort={handleSort}
						query={query}
					/>
				</Suspense>
			</ErrorBoundary>
		</>
	)
}
