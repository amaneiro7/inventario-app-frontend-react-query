import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { usePermissionFilter } from '../hooks/usePermissionFilter'
import { useNavigate } from 'react-router-dom'
import { PermissionTableWrapper } from './PermissionTableWrapper'
import { PermissionFilter } from './PermissionFilter'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'

export const PermissionList = () => {
	const navigate = useNavigate()
	const { cleanFilters, handlePageSize, handlePageClick, handleSort, handleChange, handleMultipleChange: _handleMultipleChange, applySavedFilters: _applySavedFilters, ...query } =
		usePermissionFilter()
	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
				fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<FilterSection>
						<PermissionFilter
							handleChange={handleChange}
							name={query.name}
							description={query.description}
						/>
					</FilterSection>
					<ButtonSection
						handleClear={cleanFilters}
						handleAdd={() => {
							navigate('/form/permission/add')
						}}
					/>
				</DetailsBoxWrapper>
			</ErrorBoundary>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar la tabla de datos."
				fallbackVariant="default"
			>
				<PermissionTableWrapper
					handlePageSize={handlePageSize}
					handlePageClick={handlePageClick}
					handleSort={handleSort}
					query={query}
				/>
			</ErrorBoundary>
		</>
	)
}
