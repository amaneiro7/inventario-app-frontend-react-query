import { memo } from 'react'
import { Check, Columns3, RotateCcw } from 'lucide-react'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/shared/ui/DropdownMenu'
import { type TableColumnVisibilityOption } from '@/shared/lib/hooks/useTableColumnVisibility'

interface TableColumnVisibilityMenuProps {
	columns: readonly TableColumnVisibilityOption[]
	isColumnVisible: (id: string) => boolean
	toggleColumn: (id: string) => void
	resetColumns: () => void
	hiddenCount: number
}

/**
 * Menú compacto en la barra de acciones de la tabla para mostrar/ocultar columnas opcionales.
 */
export const TableColumnVisibilityMenu = memo(
	({
		columns,
		isColumnVisible,
		toggleColumn,
		resetColumns,
		hiddenCount
	}: TableColumnVisibilityMenuProps) => {
		const toggleableColumns = columns.filter(col => !col.alwaysVisible)
		if (toggleableColumns.length === 0) return null

		return (
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<button
						type="button"
						className="border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-colors"
						aria-label="Configurar columnas visibles"
						title="Mostrar u ocultar columnas"
					>
						<Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
						<span>Columnas</span>
						{hiddenCount > 0 && (
							<span className="bg-azul/15 text-azul dark:text-azul-300 rounded-full px-1.5 py-0.2 text-[10px] font-semibold">
								-{hiddenCount}
							</span>
						)}
					</button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-52">
					<DropdownMenuLabel className="text-xs">Columnas visibles</DropdownMenuLabel>
					<DropdownMenuSeparator />
					{toggleableColumns.map(column => {
						const visible = isColumnVisible(column.id)
						return (
							<DropdownMenuItem
								key={column.id}
								onSelect={event => {
									event.preventDefault()
									toggleColumn(column.id)
								}}
								className="flex cursor-pointer items-center justify-between gap-2 text-xs"
							>
								<span className="truncate">{column.label}</span>
								<span className="inline-flex h-4 w-4 items-center justify-center">
									{visible && (
										<Check
											className="text-azul-600 h-3.5 w-3.5"
											aria-hidden="true"
										/>
									)}
								</span>
							</DropdownMenuItem>
						)
					})}
					{hiddenCount > 0 && (
						<>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onSelect={resetColumns}
								className="text-muted-foreground flex cursor-pointer items-center gap-2 text-xs"
							>
								<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Mostrar todas</span>
							</DropdownMenuItem>
						</>
					)}
				</DropdownMenuContent>
			</DropdownMenu>
		)
	}
)

TableColumnVisibilityMenu.displayName = 'TableColumnVisibilityMenu'
