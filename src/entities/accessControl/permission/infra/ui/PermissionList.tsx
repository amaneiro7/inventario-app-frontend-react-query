import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { usePermissionFilter } from '../hooks/usePermissionFilter'
import { useGetAllPermissions } from '../hooks/useGetAllPermission'
import { PermissionTableWrapper } from './PermissionTableWrapper'
import { PermissionFilter } from './PermissionFilter'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { ListTotalBadge } from '@/shared/ui/Badge/ListTotalBadge'
import { ListHeaderActions } from '@/shared/ui/ButttonSection/ListHeaderActions'

export const PermissionList = () => {
	const { cleanFilters, handlePageSize, handlePageClick, handleSort, handleChange, handleMultipleChange: _handleMultipleChange, applySavedFilters: _applySavedFilters, ...query } =
		usePermissionFilter()
	const { data: permissions, isLoading: isTotalLoading } = useGetAllPermissions(query)

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
				fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Permisos"
						titleBadge={
							<ListTotalBadge
								total={permissions?.info?.total}
								isLoading={isTotalLoading}
							/>
						}
						isDefaultOpen
						headerActions={<ListHeaderActions addUrl="/form/permission/add" />}
					>
						<FilterSection>
							<PermissionFilter
								handleChange={handleChange}
								name={query.name}
								description={query.description}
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
