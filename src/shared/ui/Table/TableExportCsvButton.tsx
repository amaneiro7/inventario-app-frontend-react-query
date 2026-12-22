import { memo } from 'react'
import { Download } from 'lucide-react'

interface TableExportCsvButtonProps {
	disabled?: boolean
	onClick: () => void
	title?: string
}

/**
 * Botón compacto para exportar a CSV las filas visibles actualmente en una tabla.
 */
export const TableExportCsvButton = memo(
	({
		disabled = false,
		onClick,
		title = 'Exportar filas visibles a CSV'
	}: TableExportCsvButtonProps) => {
		return (
			<button
				type="button"
				disabled={disabled}
				onClick={onClick}
				title={title}
				aria-label={title}
				className="border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
			>
				<Download className="h-3.5 w-3.5" aria-hidden="true" />
				<span>CSV</span>
			</button>
		)
	}
)

TableExportCsvButton.displayName = 'TableExportCsvButton'
