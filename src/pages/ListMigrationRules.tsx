import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { useMigrationRuleFilter } from '@/entities/devices/deviceEvaluation/infra/hook/useMigrationRuleFilter'
import { useGetAllMigrationRules } from '@/entities/devices/deviceEvaluation/infra/hook/useGetAllMigrationRule'
import { ListTotalBadge } from '@/shared/ui/Badge/ListTotalBadge'
import { ListHeaderActions } from '@/shared/ui/ButttonSection/ListHeaderActions'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { MigrationRulesPrimaryFilter } from '@/features/migration-rules-filter/ui/MigrationRulesPrimaryFilter'
import { MigrationRuleTableWrapper } from '@/entities/devices/deviceEvaluation/infra/ui/MigrationRuleTableWrapper'

export default function ListMigrationRules() {
	const {
		cleanFilters,
		handlePageSize,
		handlePageClick,
		handleSort,
		handleChange,
		handleMultipleChange: _handleMultipleChange,
		applySavedFilters: _applySavedFilters,
		...query
	} = useMigrationRuleFilter()
	const { data: migrationRules, isLoading: isTotalLoading } = useGetAllMigrationRules(query)
	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Reglas de migración"
						titleBadge={
							<ListTotalBadge
								total={migrationRules?.info?.total}
								isLoading={isTotalLoading}
							/>
						}
						isDefaultOpen
						headerActions={<ListHeaderActions addUrl="/form/migration-rules/add" />}
					>
						<FilterSection>
							<MigrationRulesPrimaryFilter
								handleChange={handleChange}
								minDiskGb={query.minDiskGb}
								minRamGbOperator={query.minRamGbOperator}
								minRamGb={query.minRamGb}
								minDiskGbOperator={query.minDiskGbOperator}
								isActive={query.isActive}
							/>
						</FilterSection>
						<ButtonSection handleClear={cleanFilters} />
					</CollapsableBoxWrapper>
				</DetailsBoxWrapper>
			</ErrorBoundary>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar la tabla de datos."
					fallbackVariant="default"
			>
				<MigrationRuleTableWrapper
					handlePageClick={handlePageClick}
					handlePageSize={handlePageSize}
					handleSort={handleSort}
					query={query}
				/>
			</ErrorBoundary>
		</>
	)
}
