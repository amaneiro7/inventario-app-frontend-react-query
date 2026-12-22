import { useAccessPolicyFilter } from '../hooks/useAccessPolicyFilter'
import { useGetAllAccessPolicies } from '../hooks/useGetAllAccessPolicy'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { AccessPolicyTableWrapper } from './AccessPolicyTableWrapper'
import { AccessPolicyFilter } from './AccessPolicyFilter'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { ListTotalBadge } from '@/shared/ui/Badge/ListTotalBadge'
import { ListHeaderActions } from '@/shared/ui/ButttonSection/ListHeaderActions'

export const AccessPolicyList = () => {
	const { cleanFilters, handlePageSize, handlePageClick, handleSort, handleChange, handleMultipleChange: _handleMultipleChange, applySavedFilters: _applySavedFilters, ...query } =
		useAccessPolicyFilter()
	const { data: accessPolicies, isLoading: isTotalLoading } = useGetAllAccessPolicies(query)

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
				fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Políticas de acceso"
						titleBadge={
							<ListTotalBadge
								total={accessPolicies?.info?.total}
								isLoading={isTotalLoading}
							/>
						}
						isDefaultOpen
						headerActions={<ListHeaderActions addUrl="/form/access-policy/add" />}
					>
						<FilterSection>
							<AccessPolicyFilter handleChange={handleChange} {...query} />
						</FilterSection>
						<ButtonSection handleClear={cleanFilters} />
					</CollapsableBoxWrapper>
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
