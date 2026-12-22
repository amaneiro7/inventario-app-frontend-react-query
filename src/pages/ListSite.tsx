import { lazy, Suspense, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLocationFilter } from '@/entities/locations/locations/infra/hook/useLocationFilters'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import type { FilterAsideRef } from '@/widgets/FilterAside'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { LocationPrimaryFilter } from '@/features/location-filter/ui/LocationPrimaryFilter'
import { LocationDataWrapper } from '@/widgets/tables/LocationTable'

const FilterAside = lazy(() =>
	import('@/widgets/FilterAside').then(m => ({ default: m.FilterAside }))
)
const OtherLocationFilter = lazy(() =>
	import('@/features/location-filter/ui/OtherLocationFilter').then(m => ({
		default: m.OtherLocationFilter
	}))
)

export default function ListSite() {
	const filterAsideRef = useRef<FilterAsideRef>(null)
	const navigate = useNavigate()
	const {
		cleanFilters,
		applySavedFilters,
		handlePageSize,
		handlePageClick,
		handleSort,
		handleChange,
		handleMultipleChange: _handleMultipleChange,
		...query
	} = useLocationFilter()

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper title="Filtros de Ubicación" isDefaultOpen>
						<FilterSection>
							<LocationPrimaryFilter
								administrativeRegionId={query.administrativeRegionId}
								name={query.name}
								regionId={query.regionId}
								stateId={query.stateId}
								cityId={query.cityId}
								typeOfSiteId={query.typeOfSiteId}
								subnet={query.subnet}
								handleChange={handleChange}
							/>

							<Suspense fallback={null}>
								<FilterAside ref={filterAsideRef}>
									<OtherLocationFilter
										locationStatusId={query.locationStatusId}
										administrativeRegionId={query.administrativeRegionId}
										regionId={query.regionId}
										ispLinkId={query.ispLinkId}
										agencyClassification={query.agencyClassification}
										handleChange={handleChange}
									/>
								</FilterAside>
							</Suspense>
						</FilterSection>

						<ButtonSection
							handleClear={cleanFilters}
							filterButton
							handleAdd={() => {
								navigate('/form/location/add')
							}}
							handleFilter={() => filterAsideRef.current?.handleOpen()}
						/>
						<SavedFiltersBar
							scope="location"
							routePath="/list/location"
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
				<LocationDataWrapper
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
