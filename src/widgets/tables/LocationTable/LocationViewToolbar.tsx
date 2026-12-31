import { ArrowDown, ArrowUp, LayoutGrid, Table2 } from 'lucide-react'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { cn } from '@/shared/lib/utils'

export type LocationViewMode = 'cards' | 'table'

interface LocationViewToolbarProps {
	viewMode: LocationViewMode
	orderBy?: string
	orderType?: string
	onViewModeChange: (mode: LocationViewMode) => void
	onSort: (field: string) => Promise<void>
}

const SORT_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
	{ value: '', label: 'Ordenar por...' },
	{ value: 'name', label: 'Nombre' },
	{ value: 'typeOfSiteId', label: 'Tipo de sitio' },
	{ value: 'locationStatusId', label: 'Estatus' },
	{ value: 'cityId', label: 'Ciudad' },
	{ value: 'stateId', label: 'Estado' },
	{ value: 'regionId', label: 'Región' },
	{ value: 'administrativeRegionId', label: 'Región administrativa' },
	{ value: 'subnet', label: 'Subnet' },
	{ value: 'updatedAt', label: 'Última actualización' }
]

export function LocationViewToolbar({
	viewMode,
	orderBy = '',
	orderType,
	onViewModeChange,
	onSort
}: LocationViewToolbarProps) {
	const isDesc = orderType === OrderTypes.DESC

	return (
		<div className="flex flex-wrap items-center gap-2">
			<div className="flex items-center gap-1">
				<select
					aria-label="Ordenar ubicaciones por"
					value={orderBy}
					onChange={event => {
						void onSort(event.target.value)
					}}
					className="border-border bg-card text-foreground focus-visible:ring-azul-500 h-7 rounded-md border px-2 text-xs font-medium shadow-xs focus-visible:ring-2 focus-visible:outline-none"
				>
					{SORT_OPTIONS.map(option => (
						<option key={option.value || 'default'} value={option.value}>
							{option.label}
						</option>
					))}
				</select>

				{orderBy && (
					<button
						type="button"
						onClick={() => {
							void onSort(orderBy)
						}}
						aria-label={
							isDesc
								? 'Cambiar a orden ascendente'
								: 'Cambiar a orden descendente'
						}
						title={isDesc ? 'Descendente (clic para ascendente)' : 'Ascendente (clic para descendente)'}
						className="border-border bg-card text-foreground hover:bg-muted focus-visible:ring-azul-500 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
					>
						{isDesc ? (
							<ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
						) : (
							<ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
						)}
					</button>
				)}
			</div>

			<fieldset
				aria-label="Modo de visualización"
				className="border-border bg-card m-0 inline-flex overflow-hidden rounded-md border p-0 shadow-xs"
			>
				<button
					type="button"
					aria-pressed={viewMode === 'cards'}
					onClick={() => onViewModeChange('cards')}
					className={cn(
						'focus-visible:ring-azul-500 inline-flex h-7 cursor-pointer items-center gap-1 px-2.5 text-xs font-medium transition-colors focus-visible:z-10 focus-visible:ring-2 focus-visible:outline-none',
						viewMode === 'cards'
							? 'bg-azul text-white dark:bg-azul-600'
							: 'text-muted-foreground hover:bg-muted hover:text-foreground'
					)}
				>
					<LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
					<span>Tarjetas</span>
				</button>
				<button
					type="button"
					aria-pressed={viewMode === 'table'}
					onClick={() => onViewModeChange('table')}
					className={cn(
						'border-border focus-visible:ring-azul-500 inline-flex h-7 cursor-pointer items-center gap-1 border-l px-2.5 text-xs font-medium transition-colors focus-visible:z-10 focus-visible:ring-2 focus-visible:outline-none',
						viewMode === 'table'
							? 'bg-azul text-white dark:bg-azul-600'
							: 'text-muted-foreground hover:bg-muted hover:text-foreground'
					)}
				>
					<Table2 className="h-3.5 w-3.5" aria-hidden="true" />
					<span>Tabla</span>
				</button>
			</fieldset>
		</div>
	)
}
