import { memo } from 'react'
import { RotateCcw } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface TableResetWidthsButtonProps {
	visible: boolean
	onReset: () => void
	className?: string
}

export const TableResetWidthsButton = memo(
	({ visible, onReset, className }: TableResetWidthsButtonProps) => {
		if (!visible) return null

		return (
			<div className={cn('mb-1.5 flex justify-end', className)}>
				<button
					type="button"
					onClick={onReset}
					className="border-azul-200 text-azul-900 hover:bg-azul-50 inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-white px-2.5 py-1 text-xs font-medium shadow-xs transition-colors"
				>
					<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
					Restablecer anchos de columnas
				</button>
			</div>
		)
	}
)

TableResetWidthsButton.displayName = 'TableResetWidthsButton'
