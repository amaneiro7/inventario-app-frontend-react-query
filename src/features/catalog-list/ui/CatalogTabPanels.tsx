import { type ReactNode, useMemo } from 'react'
import { type BrandDto } from '@/entities/brand/domain/dto/Brand.dto'
import { useGetAllBrands } from '@/entities/brand/infra/hooks/useGetAllBrand'
import { type ProcessorDto } from '@/entities/devices/features/processor/domain/dto/Processor.dto'
import { useGetAllProcessor } from '@/entities/devices/features/processor/infra/hooks/useGetAllProcessors'
import { type OperatingSystemDto } from '@/entities/devices/features/operatingSystem/operatingSystem/domain/dto/OperatingSystem.dto'
import { useGetAllOperatingSystem } from '@/entities/devices/features/operatingSystem/operatingSystem/infra/hook/useGetAllOperatingSystem'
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
import { Badge } from '@/shared/ui/Badge'
import { formatCatalogDate, type CatalogTabId, type CatalogTabMeta } from '../model/catalogConfig'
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

function TagBadgeList({
	items,
	emptyLabel
}: {
	items: { id: string; name: string }[]
	emptyLabel: string
}) {
	if (!items || items.length === 0) {
		return <span className="text-muted-foreground text-xs">{emptyLabel}</span>
	}
	const visible = items.slice(0, 3)
	const remaining = items.length - visible.length
	return (
		<div className="flex flex-wrap items-center gap-1 py-1">
			{visible.map(item => (
				<Badge key={item.id} variant="neutral" size="sm">
					{item.name}
				</Badge>
			))}
			{remaining > 0 && (
				<Badge variant="outline" size="sm">
					+{remaining}
				</Badge>
			)}
		</div>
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

const BRAND_COLUMNS: CatalogColumn<BrandDto>[] = [
	{
		id: 'name',
		header: 'Nombre',
		size: 'large',
		sortField: 'name',
		renderCell: row => <span className="font-medium">{row.name}</span>
	},
	{
		id: 'categories',
		header: 'Categorías asociadas',
		size: 'xxLarge',
		cellClassName: 'whitespace-normal',
		renderCell: row => <TagBadgeList items={row.categories ?? []} emptyLabel="Sin categorías" />
	},
	{
		id: 'updatedAt',
		header: 'Actualización',
		size: 'medium',
		renderCell: row => formatCatalogDate(row.updatedAt)
	}
]

const PROCESSOR_COLUMNS: CatalogColumn<ProcessorDto>[] = [
	{
		id: 'name',
		header: 'Procesador',
		size: 'xxLarge',
		sortField: 'name',
		renderCell: row => <span className="font-medium">{row.name}</span>
	},
	{
		id: 'productCollection',
		header: 'Colección',
		size: 'large',
		sortField: 'productCollection',
		renderCell: row => row.productCollection || '—'
	},
	{
		id: 'numberModel',
		header: 'Modelo',
		size: 'medium',
		renderCell: row => row.numberModel || '—'
	},
	{
		id: 'specs',
		header: 'Núcleos / Frecuencia',
		size: 'large',
		renderCell: row => (
			<div className="flex items-center gap-1.5">
				<span>
					{row.cores} núcleos · {row.frequency}
				</span>
				{row.threads && (
					<Badge variant="info-soft" size="sm">
						HT
					</Badge>
				)}
			</div>
		)
	}
]

const CARGO_COLUMNS: CatalogColumn<CargoDto>[] = [
	{
		id: 'name',
		header: 'Nombre del cargo',
		size: 'xLarge',
		sortField: 'name',
		renderCell: row => <span className="font-medium">{row.name}</span>
	},
	{
		id: 'unidades',
		header: 'Unidades asociadas',
		size: 'xxLarge',
		cellClassName: 'whitespace-normal',
		renderCell: row => <TagBadgeList items={row.unidades ?? []} emptyLabel="Sin unidades" />
	},
	{
		id: 'updatedAt',
		header: 'Actualización',
		size: 'medium',
		renderCell: row => formatCatalogDate(row.updatedAt)
	}
]

const UNIDAD_COLUMNS: CatalogColumn<UnidadDto>[] = [
	{
		id: 'name',
		header: 'Unidad',
		size: 'xxLarge',
		sortField: 'name',
		cellClassName: 'whitespace-normal py-1.5',
		renderCell: row => (
			<div className="space-y-0.5">
				<div className="font-medium">{row.name}</div>
				{row.full_chain?.text && (
					<div className="text-muted-foreground text-[11px]">{row.full_chain.text}</div>
				)}
			</div>
		)
	},
	{
		id: 'codigoInterno',
		header: 'Código / Nivel',
		size: 'medium',
		renderCell: row => `${row.codigoInterno || '—'} · Nv. ${row.level}`
	},
	{
		id: 'centroDeCosto',
		header: 'Centro de costo',
		size: 'medium',
		renderCell: row => row.centroDeCosto || '—'
	},
	{
		id: 'isUnitActive',
		header: 'Estado',
		size: 'small',
		renderCell: row => (
			<Badge variant={row.isUnitActive ? 'success-soft' : 'neutral'} size="sm">
				{row.isUnitActive ? 'Activa' : 'Inactiva'}
			</Badge>
		)
	}
]

const CITY_COLUMNS: CatalogColumn<CityDto>[] = [
	{
		id: 'name',
		header: 'Ciudad',
		size: 'large',
		sortField: 'name',
		renderCell: row => <span className="font-medium">{row.name}</span>
	},
	{
		id: 'state',
		header: 'Estado',
		size: 'large',
		renderCell: row => row.state?.name ?? '—'
	},
	{
		id: 'region',
		header: 'Región',
		size: 'medium',
		renderCell: row => row.state?.region?.name ?? '—'
	}
]

const SITE_COLUMNS: CatalogColumn<SiteDto>[] = [
	{
		id: 'name',
		header: 'Sitio',
		size: 'large',
		sortField: 'name',
		renderCell: row => <span className="font-medium">{row.name}</span>
	},
	{
		id: 'city',
		header: 'Ciudad / Estado',
		size: 'large',
		renderCell: row => {
			const cityName = row.city?.name ?? '—'
			const stateName = row.city?.state?.name
			return stateName ? `${cityName} (${stateName})` : cityName
		}
	},
	{
		id: 'address',
		header: 'Dirección',
		size: 'xxLarge',
		cellClassName: 'whitespace-normal',
		renderCell: row => row.address || '—'
	}
]

const ISPLINK_COLUMNS: CatalogColumn<ISPLinkDto>[] = [
	{
		id: 'name',
		header: 'Proveedor ISP',
		size: 'xxLarge',
		sortField: 'name',
		renderCell: row => <span className="font-medium">{row.name}</span>
	},
	{
		id: 'updatedAt',
		header: 'Actualización',
		size: 'medium',
		renderCell: row => formatCatalogDate(row.updatedAt)
	}
]

const OPERATING_SYSTEM_COLUMNS: CatalogColumn<OperatingSystemDto>[] = [
	{
		id: 'name',
		header: 'Sistema Operativo',
		size: 'xxLarge',
		sortField: 'name',
		renderCell: row => <span className="font-medium">{row.name}</span>
	},
	{
		id: 'family',
		header: 'Familia',
		size: 'medium',
		renderCell: row => row.family?.name || '—'
	},
	{
		id: 'version',
		header: 'Versión',
		size: 'medium',
		renderCell: row => row.version || '—'
	},
	{
		id: 'buildNumber',
		header: 'Compilación',
		size: 'medium',
		renderCell: row => row.buildNumber || '—'
	},
	{
		id: 'updatedAt',
		header: 'Actualización',
		size: 'medium',
		renderCell: row => formatCatalogDate(row.updatedAt)
	}
]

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
