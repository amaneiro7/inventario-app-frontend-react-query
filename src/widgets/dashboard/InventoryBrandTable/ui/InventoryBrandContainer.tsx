import { lazy, Suspense } from 'react'
import { useGetComputerCountBrandDashboard } from '@/entities/devices/dashboard/infra/hooks/useGetComputerCountBrandDashboard'
import { InventoryBrandTableLoading } from './InventoryBrandTableLoading'
import { InventoryBrandRow } from './InventoryBrandRow'
import { eventManager } from '@/shared/lib/utils/eventManager'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import type { ComputerCountBrandDashboardFilters } from '@/entities/devices/dashboard/application/createComputerCountBrandQueryParams'

const INVENTORY_BRAND_TABLE_DEFAULT_WIDTHS = {
	modelName: 240,
	brandId: 185,
	categoryId: 150,
	count: 112,
	inUse: 112,
	inAlmacen: 112,
	status: 144
} as const

const Table = lazy(() => import('@/shared/ui/Table/Table').then(m => ({ default: m.Table })))
const TableBody = lazy(() =>
	import('@/shared/ui/Table/TableBody').then(m => ({ default: m.TableBody }))
)
const TableHead = lazy(() =>
	import('@/shared/ui/Table/TableHead').then(m => ({ default: m.TableHead }))
)
const TableHeader = lazy(() =>
	import('@/shared/ui/Table/TableHeader').then(m => ({ default: m.TableHeader }))
)

const TableRow = lazy(() =>
	import('@/shared/ui/Table/TableRow').then(m => ({ default: m.TableRow }))
)

const SkeletonFallback = Array.from({
	length: 25
}).map((_, index) => <InventoryBrandTableLoading key={`loader-${index}`} />)

export function InventoryBrandContainer({
	query,
	handleSort
}: {
	query: ComputerCountBrandDashboardFilters
	handleSort: (field: string) => Promise<void>
}) {
	const { computerDashboard, isError, isLoading } = useGetComputerCountBrandDashboard(query)
	const { hasCustomWidths, resetAllWidths, getResizeProps } = useTableColumnResize({
		storageKey: 'inventory-brand-table-column-widths-v1',
		defaultWidths: INVENTORY_BRAND_TABLE_DEFAULT_WIDTHS
	})

	return (
		<>
			<TableResetWidthsButton
				variant="standalone"
				visible={hasCustomWidths}
				onReset={resetAllWidths}
			/>
			<div className="@container w-full min-w-0 overflow-x-auto rounded-lg">
				<Table resizable>
					<TableHeader>
						<TableRow>
							<TableHead
								aria-colindex={1}
								{...getResizeProps('modelName', 'Modelo')}
								size="xxLarge"
								orderByField="modelName"
								orderBy={query.orderBy}
								orderType={query.orderType}
								handleSort={eventManager(handleSort)}
							>
								Modelo
							</TableHead>
							<TableHead
								aria-colindex={2}
								{...getResizeProps('brandId', 'Marca')}
								size="xLarge"
								orderByField="brandId"
								orderBy={query.orderBy}
								orderType={query.orderType}
								handleSort={eventManager(handleSort)}
							>
								Marca
							</TableHead>
							<TableHead
								aria-colindex={3}
								{...getResizeProps('categoryId', 'Categoría')}
								size="medium"
								orderByField="categoryId"
								orderBy={query.orderBy}
								orderType={query.orderType}
								handleSort={eventManager(handleSort)}
							>
								Categoria
							</TableHead>
							<TableHead
								aria-colindex={4}
								{...getResizeProps('count', 'Cantidad')}
								size="small"
								className="text-center"
								orderByField="count"
								orderBy={query.orderBy}
								orderType={query.orderType}
								handleSort={eventManager(handleSort)}
							>
								Cantidad
							</TableHead>
							<TableHead
								aria-colindex={5}
								{...getResizeProps('inUse', 'En uso')}
								size="small"
								className="text-center"
								orderByField="inUse"
								orderBy={query.orderBy}
								orderType={query.orderType}
								handleSort={eventManager(handleSort)}
							>
								En uso
							</TableHead>
							<TableHead
								aria-colindex={6}
								{...getResizeProps('inAlmacen', 'En almacén')}
								size="small"
								className="text-center"
								orderByField="inAlmacen"
								orderBy={query.orderBy}
								orderType={query.orderType}
								handleSort={eventManager(handleSort)}
							>
								En almacen
							</TableHead>
							<TableHead
								aria-colindex={7}
								{...getResizeProps('status', 'Estatus')}
								size="medium"
							>
								Estatus
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						<>
							{isLoading && SkeletonFallback}
							{computerDashboard !== undefined && (
								<Suspense fallback={SkeletonFallback}>
									<InventoryBrandRow
										data={computerDashboard?.data}
										isError={isError}
									/>
								</Suspense>
							)}
						</>
					</TableBody>
				</Table>
			</div>
		</>
	)
}
