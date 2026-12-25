import { memo } from 'react'
import { useGetAllPermissionGroups } from '../hooks/useGetAllPermissionGroup'
import { type PermissionGroupFilters } from '../../application/createPermissionGroupQueryParams'
import { PermissionGroupGetByCriteria } from '../../application/PermissionGroupGetByCriteria'
import { PermissionGroupCard } from './PermissionGroupCard'

import { cn } from '@/shared/lib/utils'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'

interface PermissionGroupDataWrapperProps {
	query: PermissionGroupFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

export const PermissionGroupDataWrapper = memo(
	({ handlePageClick, handlePageSize, query }: PermissionGroupDataWrapperProps) => {
		const {
			data: permissionGroups,
			isError,
			isLoading,
			isFetching,
			isPlaceholderData
		} = useGetAllPermissionGroups(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		if (isError) {
			return (
				<div
					className="text-rojo-600 p-8 text-center font-medium"
					role="alert"
					aria-live="assertive"
				>
					<p>¡Ups! No se pudo cargar la información de las ubicaciones.</p>
					<p>Por favor, verifica tu conexión o intenta de nuevo más tarde.</p>
				</div>
			)
		}
		return (
			<>
				{/* Pagination Bar - show only when data is loaded and not empty */}

				{permissionGroups && !isLoading && !isError && permissionGroups.info?.total > 0 && (
					<PaginationBar
						registerOptions={PermissionGroupGetByCriteria.pageSizeOptions}
						totalPages={permissionGroups?.info?.totalPage}
						total={permissionGroups?.info?.total}
						currentPage={permissionGroups?.info?.page}
						pageSize={query.pageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}

				{/* Tabs Navigation - assuming it's related to filtering/view options */}

				<TabsNav
					isLoading={isLoading}
					isFetching={isRefreshing}
					total={permissionGroups?.info?.total}
					pageSize={query.pageSize}
					pageNumber={query.pageNumber}
					defaultPageSize={PermissionGroupGetByCriteria.defaultPageSize}
				/>

				<div className="relative w-full">
					{isRefreshing && (
						<output
							aria-live="polite"
							className="bg-azul/15 dark:bg-azul-400/20 pointer-events-none absolute inset-x-0 top-0 z-30 block h-[3px] overflow-hidden rounded-t"
						>
							<div className="table-progress-bar bg-azul dark:bg-azul-400 h-full w-1/3 rounded-full" />
							<span className="sr-only">Buscando resultados...</span>
						</output>
					)}
					<section
						aria-busy={isStaleData ? 'true' : undefined}
						className={cn(
							'grid grid-cols-[repeat(auto-fit,minmax(350px,1fr))] gap-8 transition-opacity duration-150',
							isStaleData && 'cursor-progress opacity-60'
						)}
					>
						{permissionGroups?.data.map(group => (
							<PermissionGroupCard key={group.id} permissionGroup={group} />
						))}
					</section>
				</div>
			</>
		)
	}
)

PermissionGroupDataWrapper.displayName = 'PermissionGroupDataWrapper'
