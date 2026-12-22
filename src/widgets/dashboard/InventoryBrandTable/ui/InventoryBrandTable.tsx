import { memo, Suspense } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/ui/Card'
import { useComputerCountBrandDashboardFilter } from '@/entities/devices/dashboard/infra/hooks/useComputerCountBrandDashboardFilters'
import { MainInventoryBrandTableFilter } from './MainInventoryBrandTableFilter'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { FilterSection } from '@/shared/ui/FilterSection'
import { PrimaryFilterSkeleton } from '@/widgets/tables/PrimaryFilterSkeleton'
import { InventoryBrandContainer } from './InventoryBrandContainer'

export const InventoryBrandTable = memo(() => {
	const {
		cleanFilters,
		handlePageSize,
		handlePageClick,
		handleSort,
		handleChange,
		handleMultipleChange: _handleMultipleChange,
		applySavedFilters: _applySavedFilters,
		...query
	} =
		useComputerCountBrandDashboardFilter()

	return (
		<Card>
			<CardHeader>
				<CardTitle>Inventario de Equipos por Marca y Categoría</CardTitle>
				<CardDescription className="pb-2">
					Tabla detallada con filtros para explorar el inventario por marca y categoría
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col justify-center">
				<ErrorBoundary
					fallbackMessage="No se pudieron cargar los filrtros."
					fallbackVariant="default"
				>
					<FilterSection>
						<Suspense fallback={<PrimaryFilterSkeleton inputQuantity={4} />}>
							<MainInventoryBrandTableFilter
								handleChange={handleChange}
								brandId={query.brandId}
								categoryId={query.categoryId}
								modelName={query.modelName}
								siteId={query.siteId}
							/>
						</Suspense>
					</FilterSection>
					<InventoryBrandContainer query={query} handleSort={handleSort} />
				</ErrorBoundary>
			</CardContent>
		</Card>
	)
})

InventoryBrandTable.displayName = 'InventoryBrandTable'
