import { memo, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { useGetAllPermissionGroups } from '../hooks/useGetAllPermissionGroup'
import { type PermissionGroupFilters } from '../../application/createPermissionGroupQueryParams'
import { PermissionGroupGetByCriteria } from '../../application/PermissionGroupGetByCriteria'
import { PermissionGroupCard } from './PermissionGroupCard'
import { PermissionGroupTableView } from './PermissionGroupTableView'
import { type PermissionGroupViewMode, PermissionGroupViewToolbar } from './PermissionGroupViewToolbar'
import { cn } from '@/shared/lib/utils'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { TabsNav } from '@/shared/ui/Tabs/TabsNav'

const VIEW_MODE_STORAGE_KEY = 'inventory-permission-group-view-mode'

function readInitialViewMode(): PermissionGroupViewMode {
	try {
		return window.localStorage.getItem(VIEW_MODE_STORAGE_KEY) === 'table' ? 'table' : 'cards'
	} catch {
		return 'cards'
	}
}

interface PermissionGroupDataWrapperProps {
	query: PermissionGroupFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

function PermissionGroupCardSkeleton() {
	return (
		<div className="border-border bg-card flex h-full min-h-52 flex-col gap-3 rounded-lg border border-t-2 p-6 shadow-lg">
			<div className="bg-muted h-5 w-2/3 animate-pulse rounded" />
			<div className="bg-muted h-3 w-full animate-pulse rounded" />
			<div className="bg-muted h-3 w-5/6 animate-pulse rounded" />
			<div className="mt-auto flex gap-1">
				<div className="bg-muted h-4 w-16 animate-pulse rounded" />
				<div className="bg-muted h-4 w-20 animate-pulse rounded" />
				<div className="bg-muted h-4 w-12 animate-pulse rounded" />
			</div>
		</div>
	)
}

export const PermissionGroupDataWrapper = memo(
	({ handlePageClick, handlePageSize, handleSort, query }: PermissionGroupDataWrapperProps) => {
		const [viewMode, setViewMode] = useState<PermissionGroupViewMode>(readInitialViewMode)
		const {
			data: permissionGroups,
			isError,
			isLoading,
			isFetching,
			isPlaceholderData
		} = useGetAllPermissionGroups(query)
		const isRefreshing = Boolean(isFetching && !isLoading)
		const isStaleData = Boolean(isRefreshing && isPlaceholderData)
		const showSkeletons = isLoading && !permissionGroups?.data
		const groups = permissionGroups?.data ?? []
		const total = permissionGroups?.info?.total ?? permissionGroups?.data?.length
		const effectivePageSize = query.pageSize ?? PermissionGroupGetByCriteria.defaultPageSize
		const computedTotalPages =
			total !== undefined && effectivePageSize > 0
				? Math.max(1, Math.ceil(total / effectivePageSize))
				: 1
		const totalPages = Math.max(permissionGroups?.info?.totalPage ?? 0, computedTotalPages)
		const skeletonCount = Math.min(effectivePageSize, 12)

		const handleViewModeChange = (nextMode: PermissionGroupViewMode) => {
			setViewMode(nextMode)
			try {
				window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, nextMode)
			} catch {
				// Ignorar si localStorage no está disponible
			}
		}

		if (isError) {
			return (
				<div
					className="text-rojo-600 p-8 text-center font-medium text-pretty"
					role="alert"
					aria-live="assertive"
				>
					<p>¡Ups! No se pudo cargar la información de los grupos de permisos.</p>
					<p>Por favor, verifica tu conexión o intenta de nuevo más tarde.</p>
				</div>
			)
		}

		return (
			<div className="space-y-4">
				<TabsNav
					isLoading={isLoading}
					isFetching={isRefreshing}
					total={total}
					pageSize={query.pageSize}
					pageNumber={query.pageNumber}
					defaultPageSize={PermissionGroupGetByCriteria.defaultPageSize}
					actions={
						<PermissionGroupViewToolbar
							viewMode={viewMode}
							orderBy={query.orderBy ?? PermissionGroupGetByCriteria.defaultOrderBy}
							orderType={query.orderType}
							onViewModeChange={handleViewModeChange}
							onSort={handleSort}
						/>
					}
				/>

				<div className="relative w-full">
					{isRefreshing && viewMode === 'cards' && (
						<output
							aria-live="polite"
							className="bg-azul/15 dark:bg-azul-400/20 pointer-events-none absolute inset-x-0 top-0 z-30 block h-[3px] overflow-hidden rounded-t"
						>
							<div className="table-progress-bar bg-azul dark:bg-azul-400 h-full w-1/3 rounded-full" />
							<span className="sr-only">Buscando resultados...</span>
						</output>
					)}

					{viewMode === 'table' ? (
						<PermissionGroupTableView
							permissionGroups={groups}
							showSkeletons={showSkeletons}
							skeletonCount={skeletonCount}
							isRefreshing={isRefreshing}
							isStaleData={isStaleData}
							orderBy={query.orderBy}
							orderType={query.orderType}
							handleSort={handleSort}
						/>
					) : (
						<section
							aria-busy={isStaleData ? 'true' : undefined}
							className={cn(
								'grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6 transition-opacity duration-150',
								isStaleData && 'cursor-progress opacity-60'
							)}
						>
							{showSkeletons ? (
								Array.from({ length: skeletonCount }).map((_, index) => (
									<PermissionGroupCardSkeleton key={`pg-skeleton-${index}`} />
								))
							) : groups.length === 0 ? (
								<output className="text-muted-foreground col-span-full block py-8 text-center">
									<ShieldCheck
										className="text-muted-foreground/70 mx-auto mb-4 h-12 w-12"
										aria-hidden="true"
									/>
									<p className="mb-2 text-lg font-semibold">
										No se encontraron grupos de permisos.
									</p>
									<p>Intenta ajustar tus filtros o crea un nuevo grupo.</p>
								</output>
							) : (
								groups.map(group => (
									<PermissionGroupCard key={group.id} permissionGroup={group} />
								))
							)}
						</section>
					)}
				</div>

				{permissionGroups && !isLoading && total !== undefined && total > 0 && (
					<PaginationBar
						registerOptions={PermissionGroupGetByCriteria.pageSizeOptions}
						totalPages={totalPages}
						total={total}
						currentPage={permissionGroups.info?.page ?? 1}
						pageSize={effectivePageSize}
						handlePageClick={handlePageClick}
						handlePageSize={handlePageSize}
					/>
				)}
			</div>
		)
	}
)

PermissionGroupDataWrapper.displayName = 'PermissionGroupDataWrapper'
