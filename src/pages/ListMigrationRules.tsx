import { useNavigate } from 'react-router-dom'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { useMigrationRuleFilter } from '@/entities/devices/deviceEvaluation/infra/hook/useMigrationRuleFilter'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { MigrationRulesPrimaryFilter } from '@/features/migration-rules-filter/ui/MigrationRulesPrimaryFilter'
import { MigrationRuleTableWrapper } from '@/entities/devices/deviceEvaluation/infra/ui/MigrationRuleTableWrapper'

export default function ListMigrationRules() {
	const navigate = useNavigate()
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
	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper title="Filtros de búsqueda" isDefaultOpen>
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
						<ButtonSection
							handleClear={cleanFilters}
							handleAdd={() => {
								navigate('/form/migration-rules/add')
							}}
						/>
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
