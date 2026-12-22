import { useDownloadExcelService } from '@/shared/lib/hooks/useDownloadExcelService'
import { useModelsFilter } from '@/entities/model/models/infra/hook/useModelsFilters'
import { useGetAllModel } from '@/entities/model/models/infra/hook/useGetAllModel'
import { ListTotalBadge } from '@/shared/ui/Badge/ListTotalBadge'
import { ListHeaderActions } from '@/shared/ui/ButttonSection/ListHeaderActions'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FilterSection } from '@/shared/ui/FilterSection'
import { ButtonSection } from '@/shared/ui/ButttonSection/ButtonSection'
import { SavedFiltersBar } from '@/features/saved-filters/ui/SavedFiltersBar'
import { ModelPrimaryFilter } from '@/features/model-filter/ui/ModelPrimaryFilter'
import { TableModelWrapper } from '@/widgets/tables/ModelTable'

export default function ListModel() {
	const {
		cleanFilters,
		applySavedFilters,
		handlePageSize,
		handlePageClick,
		handleSort,
		handleChange,
		handleMultipleChange: _handleMultipleChange,
		...query
	} = useModelsFilter()

	const { data: models, isLoading: isTotalLoading } = useGetAllModel({
		query,
		refetchInterval: 60000
	})
	const { download, isDownloading } = useDownloadExcelService()

	const handleDownloadToExcel = async () => {
		await download({ source: 'model', query })
	}

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
					fallbackVariant="default"
			>
				<DetailsBoxWrapper>
					<CollapsableBoxWrapper
						title="Modelos"
						titleBadge={
							<ListTotalBadge total={models?.info?.total} isLoading={isTotalLoading} />
						}
						isDefaultOpen
						headerActions={
							<ListHeaderActions
								onExportToExcel={handleDownloadToExcel}
								isDownloading={isDownloading}
								addUrl="/form/model/add"
							/>
						}
					>
						<FilterSection>
							<ModelPrimaryFilter
								handleChange={handleChange}
								categoryId={query.categoryId}
								mainCategoryId={query.mainCategoryId}
								brandId={query.brandId}
								id={query.id}
							/>
						</FilterSection>

						<ButtonSection handleClear={cleanFilters} />
						<SavedFiltersBar
							scope="model"
							routePath="/list/model"
							query={query}
							onApply={applySavedFilters}
						/>
					</CollapsableBoxWrapper>
				</DetailsBoxWrapper>
			</ErrorBoundary>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar la tabla de datos."
					fallbackVariant="default"
			>
				<TableModelWrapper
					handlePageSize={handlePageSize}
					handlePageClick={handlePageClick}
					handleSort={handleSort}
					query={query}
				/>
			</ErrorBoundary>
		</>
	)
}
