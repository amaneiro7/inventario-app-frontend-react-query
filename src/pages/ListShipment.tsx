import { lazy, Suspense, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useShipmentFilter } from '@/entities/shipment/infra/hooks/useShipmentFilter'
import { type FilterAsideRef } from '@/widgets/FilterAside'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { ShipmentPrimaryFilter } from '@/features/shipment-filter/ui/ShipmentPrimaryFilter'
import { TableShipmentWrapper } from '@/widgets/tables/ShipmentTable'

const FilterAside = lazy(() =>
	import('@/widgets/FilterAside').then(m => ({ default: m.FilterAside }))
)
const ShipmentOtherFilter = lazy(() =>
	import('@/features/shipment-filter/ui/ShipmentOtherFilter').then(m => ({
		default: m.ShipmentOtherFilter
	}))
)

export default function ListShipment() {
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
	} = useShipmentFilter()

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper title="Filtros de búsqueda" isDefaultOpen>
						<FilterSection>
							<ShipmentPrimaryFilter
								handleChange={handleChange}
								shipmentCode={query.shipmentCode}
								status={query.status}
								destination={query.destination}
								shipmentDate={query.shipmentDate}
								deliveryDate={query.deliveryDate}
								sentBy={query.sentBy}
							/>

							<Suspense fallback={null}>
								<FilterAside ref={filterAsideRef}>
									<ShipmentOtherFilter
										reason={query.reason}
										origin={query.origin}
										receivedBy={query.receivedBy}
										trackingNumber={query.trackingNumber}
										observation={query.observation}
										deviceId={query.deviceId}
										handleChange={handleChange}
									/>
								</FilterAside>
							</Suspense>
						</FilterSection>

						<ButtonSection
							handleClear={cleanFilters}
							filterButton
							handleAdd={() => {
								navigate('/form/shipment/add')
							}}
							handleFilter={() => filterAsideRef.current?.handleOpen()}
						/>
						<SavedFiltersBar
							scope="shipment"
							routePath="/list/shipment"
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
				<TableShipmentWrapper
					handlePageSize={handlePageSize}
					handlePageClick={handlePageClick}
					handleSort={handleSort}
					query={query}
				/>
			</ErrorBoundary>
		</>
	)
}
