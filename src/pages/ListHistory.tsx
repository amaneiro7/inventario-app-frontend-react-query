import { useHistoryFilter } from '@/entities/history/infra/hook/useHistoryFilters'
import { useGetAllHistorys } from '@/entities/history/infra/hook/useGetAllHistory'
import { ListTotalBadge } from '@/shared/ui/Badge/ListTotalBadge'
import { ListHeaderActions } from '@/shared/ui/ButttonSection/ListHeaderActions'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { HistoryPrimaryFilter } from '@/features/history-filter/ui/HistoryPrimaryFilter'
import { TableHistoryWrapper } from '@/widgets/tables/HistoryTable'

export default function ListHistory() {
	const {
		cleanFilters,
		applySavedFilters,
		handlePageSize,
		handlePageClick,
		handleSort,
		handleChange,
		handleMultipleChange: _handleMultipleChange,
		...query
	} = useHistoryFilter()

	const { data: histories, isLoading: isTotalLoading } = useGetAllHistorys(query)

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper data-tour="history-filters">
					<CollapsableBoxWrapper
						title="Historial de cambios"
						titleBadge={
							<ListTotalBadge
								total={histories?.info?.total}
								isLoading={isTotalLoading}
							/>
						}
						isDefaultOpen
						headerActions={<ListHeaderActions addUrl="/form/device/add" />}
					>
						<FilterSection>
							<HistoryPrimaryFilter
								employeeId={query.employeeId ?? undefined}
								deviceId={query.deviceId ?? undefined}
								userId={query.userId ?? undefined}
								entityType={query.entityType ?? undefined}
								action={query.action}
								startDate={query.startDate}
								endDate={query.endDate}
								handleChange={handleChange}
							/>
						</FilterSection>

						<ButtonSection handleClear={cleanFilters} />
						<SavedFiltersBar
							scope="history"
							routePath="/list/history"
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
			<div data-tour="history-table">
				<TableHistoryWrapper
					handlePageSize={handlePageSize}
					handlePageClick={handlePageClick}
					handleSort={handleSort}
					query={query}
				/>
			</div>
			</ErrorBoundary>
		</>
	)
}
