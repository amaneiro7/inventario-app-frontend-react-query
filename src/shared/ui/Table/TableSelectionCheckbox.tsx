import { memo } from 'react'
import { TableCell } from './TableCell'
import { TableHead } from './TableHead'

interface TableSelectionHeadProps {
	checked: boolean
	indeterminate: boolean
	disabled?: boolean
	onChange: () => void
	ariaLabel?: string
}

/**
 * Celda de cabecera con checkbox maestro para seleccionar o deseleccionar la página actual.
 */
export const TableSelectionHead = memo(
	({
		checked,
		indeterminate,
		disabled = false,
		onChange,
		ariaLabel = 'Seleccionar todos los equipos de esta página'
	}: TableSelectionHeadProps) => {
		return (
			<TableHead
				aria-colindex={1}
				isTab
				size="xxSmall"
				width={44}
				className="px-2 text-center"
			>
				<input
					type="checkbox"
					ref={el => {
						if (el) {
							el.indeterminate = indeterminate
						}
					}}
					aria-label={ariaLabel}
					checked={checked}
					disabled={disabled}
					onChange={onChange}
					className="accent-naranja-500 h-4 w-4 cursor-pointer rounded align-middle disabled:cursor-not-allowed disabled:opacity-50"
				/>
			</TableHead>
		)
	}
)

TableSelectionHead.displayName = 'TableSelectionHead'

interface TableSelectionCellProps {
	checked: boolean
	onChange: () => void
	ariaLabel: string
}

/**
 * Celda de fila con checkbox individual para selección múltiple.
 */
export const TableSelectionCell = memo(
	({ checked, onChange, ariaLabel }: TableSelectionCellProps) => {
		return (
			<TableCell aria-colindex={1} size="xxSmall" className="px-2 text-center">
				<input
					type="checkbox"
					aria-label={ariaLabel}
					checked={checked}
					onChange={onChange}
					className="accent-naranja-500 h-4 w-4 cursor-pointer rounded align-middle"
				/>
			</TableCell>
		)
	}
)

TableSelectionCell.displayName = 'TableSelectionCell'
