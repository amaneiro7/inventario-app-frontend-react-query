import { type ReactNode, useMemo } from 'react'
import { type BrandDto } from '@/entities/brand/domain/dto/Brand.dto'
import { useGetAllBrands } from '@/entities/brand/infra/hooks/useGetAllBrand'
import { type OperatingSystemDto } from '@/entities/devices/features/operatingSystem/operatingSystem/domain/dto/OperatingSystem.dto'
import { useGetAllOperatingSystem } from '@/entities/devices/features/operatingSystem/operatingSystem/infra/hook/useGetAllOperatingSystem'
import { type ProcessorDto } from '@/entities/devices/features/processor/domain/dto/Processor.dto'
import { useGetAllProcessor } from '@/entities/devices/features/processor/infra/hooks/useGetAllProcessors'
import { type CargoDto } from '@/entities/employee/cargo/domain/dto/Cargo.dto'
import { useGetAllCargo } from '@/entities/employee/cargo/infra/hook/useGetAllCargo'
import { type UnidadDto } from '@/entities/employee/unidad/domain/dto/Unidad.dto'
import { useGetAllUnidad } from '@/entities/employee/unidad/infra/hook/useGetAllUnidad'
import { type CityDto } from '@/entities/locations/city/domain/dto/City.dto'
import { useGetAllCity } from '@/entities/locations/city/infra/hook/useGetAllCity'
import { type ISPLinkDto } from '@/entities/locations/ispLinks/domain/dto/ISPLink.dto'
import { useGetAllISPLink } from '@/entities/locations/ispLinks/infra/hook/useGetAllISPLink'
import { type SiteDto } from '@/entities/locations/site/domain/dto/Site.dto'
import { useGetAllSites } from '@/entities/locations/site/infra/hook/useGetAllSite'
import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	BRAND_COLUMNS,
	CARGO_COLUMNS,
	CITY_COLUMNS,
	ISPLINK_COLUMNS,
	OPERATING_SYSTEM_COLUMNS,
	PROCESSOR_COLUMNS,
	SITE_COLUMNS,
	UNIDAD_COLUMNS
} from '../model/catalogColumns'
import { type CatalogTabId, type CatalogTabMeta } from '../model/catalogConfig'
import { type CatalogTableQueryState, useCatalogTableState } from '../model/useCatalogTableState'
import { type CatalogColumn, CatalogTableView } from './CatalogTableView'

interface PanelProps {
	tab: CatalogTabMeta
	canCreate: boolean
	canEdit: boolean
}

interface CatalogQueryResult<T> {
	data?: Response<T>
	isLoading: boolean
	isFetching?: boolean
	isError: boolean
	refetch: () => Promise<unknown> | unknown
}

function useCatalogQueryParams(state: CatalogTableQueryState) {
	return useMemo(
		() => ({
			name: state.debouncedSearch || undefined,
			pageNumber: state.pageNumber,
			pageSize: state.pageSize,
			orderBy: state.orderBy,
			orderType: state.orderType
		}),
		[state.debouncedSearch, state.pageNumber, state.pageSize, state.orderBy, state.orderType]
	)
}

function CatalogPanelFrame<T extends { id: string; name: string }>({
	tab,
	canCreate,
	canEdit,
	columns,
	state,
	queryResult
}: PanelProps & {
	columns: CatalogColumn<T>[]
	state: CatalogTableQueryState
	queryResult: CatalogQueryResult<T>
}) {
	return (
		<CatalogTableView
			tab={tab}
			columns={columns}
			rows={queryResult.data?.data ?? []}
			getRowId={row => row.id}
			getRowName={row => row.name}
			isLoading={queryResult.isLoading}
			isFetching={queryResult.isFetching}
			isError={queryResult.isError}
			onRetry={() => {
				void queryResult.refetch()
			}}
			searchValue={state.searchValue}
			onSearchChange={state.handleSearchChange}
			onClearSearch={state.handleClearSearch}
			pageNumber={state.pageNumber}
			pageSize={state.pageSize}
			total={queryResult.data?.info?.total ?? 0}
			totalPages={queryResult.data?.info?.totalPage ?? 0}
			onPageChange={state.handlePageChange}
			onPageSizeChange={state.handlePageSizeChange}
			orderBy={state.orderBy}
			orderType={state.orderType}
			onSort={state.handleSort}
			canCreate={canCreate}
			canEdit={canEdit}
		/>
	)
}

function createCatalogPanel<T extends { id: string; name: string }>(
	columns: CatalogColumn<T>[],
	useQueryHook: (query: ReturnType<typeof useCatalogQueryParams>) => CatalogQueryResult<T>
) {
	return function CatalogPanel({ tab, canCreate, canEdit }: PanelProps) {
		const state = useCatalogTableState()
		const query = useCatalogQueryParams(state)
		const queryResult = useQueryHook(query)

		return (
			<CatalogPanelFrame
				tab={tab}
				canCreate={canCreate}
				canEdit={canEdit}
				columns={columns}
				state={state}
				queryResult={queryResult}
			/>
		)
	}
}

const BrandCatalogPanel = createCatalogPanel<BrandDto>(BRAND_COLUMNS, useGetAllBrands)
const ProcessorCatalogPanel = createCatalogPanel<ProcessorDto>(
	PROCESSOR_COLUMNS,
	useGetAllProcessor
)
const OperatingSystemCatalogPanel = createCatalogPanel<OperatingSystemDto>(
	OPERATING_SYSTEM_COLUMNS,
	useGetAllOperatingSystem
)
const CargoCatalogPanel = createCatalogPanel<CargoDto>(CARGO_COLUMNS, useGetAllCargo)
const UnidadCatalogPanel = createCatalogPanel<UnidadDto>(UNIDAD_COLUMNS, useGetAllUnidad)
const CityCatalogPanel = createCatalogPanel<CityDto>(CITY_COLUMNS, useGetAllCity)
const SiteCatalogPanel = createCatalogPanel<SiteDto>(SITE_COLUMNS, useGetAllSites)
const ISPLinkCatalogPanel = createCatalogPanel<ISPLinkDto>(ISPLINK_COLUMNS, useGetAllISPLink)

const CATALOG_PANEL_MAP: Record<CatalogTabId, (props: PanelProps) => ReactNode> = {
	brand: props => <BrandCatalogPanel {...props} />,
	processor: props => <ProcessorCatalogPanel {...props} />,
	operatingsystem: props => <OperatingSystemCatalogPanel {...props} />,
	cargo: props => <CargoCatalogPanel {...props} />,
	unidad: props => <UnidadCatalogPanel {...props} />,
	city: props => <CityCatalogPanel {...props} />,
	site: props => <SiteCatalogPanel {...props} />,
	isplink: props => <ISPLinkCatalogPanel {...props} />
}

export function renderCatalogTabPanel(props: PanelProps): ReactNode {
	return CATALOG_PANEL_MAP[props.tab.id](props)
}
