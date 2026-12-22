import { useNavigate } from 'react-router-dom'
import { useAccessPolicyFilter } from '../hooks/useAccessPolicyFilter'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { AccessPolicyTableWrapper } from './AccessPolicyTableWrapper'
import { AccessPolicyFilter } from './AccessPolicyFilter'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'

export const AccessPolicyList = () => {
	const navigate = useNavigate()
	const { cleanFilters, handlePageSize, handlePageClick, handleSort, handleChange, handleMultipleChange: _handleMultipleChange, applySavedFilters: _applySavedFilters, ...query } =
		useAccessPolicyFilter()
	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
				fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<FilterSection>
						<AccessPolicyFilter handleChange={handleChange} {...query} />
					</FilterSection>
					<ButtonSection
						handleClear={cleanFilters}
						handleAdd={() => {
							navigate('/form/access-policy/add')
						}}
					/>
				</DetailsBoxWrapper>
			</ErrorBoundary>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar la tabla de datos."
				fallbackVariant="default"
			>
				<AccessPolicyTableWrapper
					handlePageSize={handlePageSize}
					handlePageClick={handlePageClick}
					handleSort={handleSort}
					query={query}
				/>
			</ErrorBoundary>
		</>
	)
}
