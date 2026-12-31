import { type BrandDto } from '@/entities/brand/domain/dto/Brand.dto'
import { type OperatingSystemDto } from '@/entities/devices/features/operatingSystem/operatingSystem/domain/dto/OperatingSystem.dto'
import { type ProcessorDto } from '@/entities/devices/features/processor/domain/dto/Processor.dto'
import { type CargoDto } from '@/entities/employee/cargo/domain/dto/Cargo.dto'
import { type UnidadDto } from '@/entities/employee/unidad/domain/dto/Unidad.dto'
import { type CityDto } from '@/entities/locations/city/domain/dto/City.dto'
import { type ISPLinkDto } from '@/entities/locations/ispLinks/domain/dto/ISPLink.dto'
import { type SiteDto } from '@/entities/locations/site/domain/dto/Site.dto'
import { Badge } from '@/shared/ui/Badge'
import { formatCatalogDate } from './catalogConfig'
import { type CatalogColumn } from '../ui/CatalogTableView'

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

export const BRAND_COLUMNS: CatalogColumn<BrandDto>[] = [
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

export const PROCESSOR_COLUMNS: CatalogColumn<ProcessorDto>[] = [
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

export const CARGO_COLUMNS: CatalogColumn<CargoDto>[] = [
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

export const UNIDAD_COLUMNS: CatalogColumn<UnidadDto>[] = [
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

export const CITY_COLUMNS: CatalogColumn<CityDto>[] = [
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

export const SITE_COLUMNS: CatalogColumn<SiteDto>[] = [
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

export const ISPLINK_COLUMNS: CatalogColumn<ISPLinkDto>[] = [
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

export const OPERATING_SYSTEM_COLUMNS: CatalogColumn<OperatingSystemDto>[] = [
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
