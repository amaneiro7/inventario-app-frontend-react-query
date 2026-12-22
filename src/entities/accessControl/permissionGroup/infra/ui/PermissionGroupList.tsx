import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { usePermissionGroupFilter } from '../hooks/usePermissionGroupFilter'
import { useGetAllPermissionGroups } from '../hooks/useGetAllPermissionGroup'
import { PermissionGroupDataWrapper } from './PermissionGroupDataWrapper'
import { PermissionGroupFilter } from './PermissionGroupFilter'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { ListTotalBadge } from '@/shared/ui/Badge/ListTotalBadge'
import { ListHeaderActions } from '@/shared/ui/ButttonSection/ListHeaderActions'

export const PermissionGroupList = () => {
	const { cleanFilters, handlePageSize, handlePageClick, handleSort, handleChange, handleMultipleChange: _handleMultipleChange, applySavedFilters: _applySavedFilters, ...query } =
		usePermissionGroupFilter()
	const { data: permissionGroups, isLoading: isTotalLoading } = useGetAllPermissionGroups(query)

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
				fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Grupos de permisos"
						titleBadge={
							<ListTotalBadge
								total={permissionGroups?.info?.total}
								isLoading={isTotalLoading}
							/>
						}
						isDefaultOpen
						headerActions={<ListHeaderActions addUrl="/form/permission-groups/add" />}
					>
						<FilterSection>
							<PermissionGroupFilter
								handleChange={handleChange}
								name={query.name}
								description={query.description}
								permissionId={query.permissionId}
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
