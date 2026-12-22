import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { usePermissionGroupFilter } from '../hooks/usePermissionGroupFilter'
import { useNavigate } from 'react-router-dom'
import { PermissionGroupDataWrapper } from './PermissionGroupDataWrapper'
import { PermissionGroupFilter } from './PermissionGroupFilter'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'

export const PermissionGroupList = () => {
	const navigate = useNavigate()
	const { cleanFilters, handlePageSize, handlePageClick, handleSort, handleChange, handleMultipleChange: _handleMultipleChange, applySavedFilters: _applySavedFilters, ...query } =
		usePermissionGroupFilter()
	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
				fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<FilterSection>
						<PermissionGroupFilter
							handleChange={handleChange}
							name={query.name}
							description={query.description}
							permissionId={query.permissionId}
						/>
					</FilterSection>
					<ButtonSection
						handleClear={cleanFilters}
						handleAdd={() => {
							navigate('/form/permission-groups/add')
						}}
					/>
				</DetailsBoxWrapper>
			</ErrorBoundary>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar la tabla de datos."
				fallbackVariant="default"
			>
				<PermissionGroupDataWrapper
					handleChange={handleChange}
					handlePageSize={handlePageSize}
					handlePageClick={handlePageClick}
					handleSort={handleSort}
					query={query}
				/>
			</ErrorBoundary>
		</>
	)
}
