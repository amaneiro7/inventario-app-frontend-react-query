import { lazy, Suspense, useRef } from 'react'
import { useShipmentFilter } from '@/entities/shipment/infra/hooks/useShipmentFilter'
import { useGetAllShipments } from '@/entities/shipment/infra/hooks/useGetAllShipment'
import { ListTotalBadge } from '@/shared/ui/Badge/ListTotalBadge'
import { ListHeaderActions } from '@/shared/ui/ButttonSection/ListHeaderActions'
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

	const { data: shipments, isLoading: isTotalLoading } = useGetAllShipments(query)

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper data-tour="shipment-filters">
					<CollapsableBoxWrapper
						title="Envíos"
						titleBadge={
							<ListTotalBadge
								total={shipments?.info?.total}
								isLoading={isTotalLoading}
							/>
						}
						isDefaultOpen
						headerActions={<ListHeaderActions addUrl="/form/shipment/add" />}
					>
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
