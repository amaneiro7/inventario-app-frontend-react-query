import { memo } from 'react'
import { Printer } from 'lucide-react'

interface TablePrintReportButtonProps {
	disabled?: boolean
	onClick: () => void
	title?: string
}

/**
 * Botón compacto para imprimir o guardar como PDF los registros visibles de una tabla.
 */
export const TablePrintReportButton = memo(
	({
		disabled = false,
		onClick,
		title = 'Imprimir o guardar como PDF'
	}: TablePrintReportButtonProps) => {
		return (
			<button
				type="button"
				disabled={disabled}
				onClick={onClick}
				title={title}
				aria-label={title}
				className="border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
			>
				<Printer className="h-3.5 w-3.5" aria-hidden="true" />
				<span>PDF</span>
			</button>
		)
	}
)

TablePrintReportButton.displayName = 'TablePrintReportButton'
