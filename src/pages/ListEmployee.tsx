import { lazy, Suspense, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEmployeeFilter } from '@/entities/employee/employee/infra/hook/useEmployeeFilters'
import { useDownloadExcelService } from '@/shared/lib/hooks/useDownloadExcelService'
import { type FilterAsideRef } from '@/widgets/FilterAside'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { EmployeePrimaryFilter } from '@/features/employee-filter/ui/EmployeePrimaryFilter'
import { TableEmployeeWrapper } from '@/widgets/tables/EmployeeTable'

const FilterAside = lazy(() =>
	import('@/widgets/FilterAside').then(m => ({ default: m.FilterAside }))
)
const EmployeeOtherFilter = lazy(() =>
	import('@/features/employee-filter/ui/EmployeeOtherFilter').then(m => ({
		default: m.EmployeeOtherFilter
	}))
)

export default function ListEmployee() {
	const filterAsideRef = useRef<FilterAsideRef>(null)
	const navigate = useNavigate()
	const { handleChange, cleanFilters, applySavedFilters, handlePageSize, handlePageClick, handleMultipleChange: _handleMultipleChange, handleSort, ...query } =
		useEmployeeFilter()

	const { download, isDownloading } = useDownloadExcelService()

	const handleDownloadToExcel = async () => {
		await download({ source: 'employee', query })
	}

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper title="Filtros de búsqueda" isDefaultOpen>
						<FilterSection>
							<EmployeePrimaryFilter
								cargoId={query.cargoId}
								isStillWorking={query.isStillWorking}
								locationId={query.locationId}
								unidadId={query.unidadId}
								type={query.type}
								cityId={query.cityId}
								stateId={query.stateId}
								regionId={query.regionId}
								userName={query.userName}
								handleChange={handleChange}
							/>

							<Suspense fallback={null}>
								<FilterAside ref={filterAsideRef}>
									<EmployeeOtherFilter
										name={query.name}
										lastName={query.lastName}
										email={query.email}
										cedula={query.cedula}
										employeeCode={query.employeeCode}
										regionId={query.regionId}
										stateId={query.stateId}
										cityId={query.cityId}
										handleChange={handleChange}
									/>
								</FilterAside>
							</Suspense>
						</FilterSection>

						<ButtonSection
							handleExportToExcel={handleDownloadToExcel}
							loading={isDownloading}
							filterButton
							handleClear={cleanFilters}
							handleAdd={() => {
								navigate('/form/employee/add')
							}}
							handleFilter={() => filterAsideRef.current?.handleOpen()}
						/>
						<SavedFiltersBar
							scope="employee"
							routePath="/list/usuarios"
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
				<TableEmployeeWrapper
					handlePageSize={handlePageSize}
					handlePageClick={handlePageClick}
					handleSort={handleSort}
					query={query}
				/>
			</ErrorBoundary>
		</>
	)
}
