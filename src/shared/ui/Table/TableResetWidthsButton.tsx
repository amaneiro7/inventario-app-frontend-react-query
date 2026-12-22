import { memo } from 'react'
import { RotateCcw } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface TableResetWidthsButtonProps {
	visible: boolean
	onReset: () => void
	variant?: 'inline' | 'standalone'
	className?: string
}

export const TableResetWidthsButton = memo(
	({ visible, onReset, variant = 'inline', className }: TableResetWidthsButtonProps) => {
		const button = visible ? (
			<button
				type="button"
				onClick={onReset}
				title="Restablecer anchos de columnas"
				className={cn(
					'border-azul-200 text-azul-900 hover:bg-azul-50 inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border bg-white px-2 py-0.5 text-[11px] leading-none font-medium shadow-xs transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
					variant === 'inline' && className
				)}
			>
				<RotateCcw className="h-3 w-3" aria-hidden="true" />
				Restablecer columnas
			</button>
		) : null

		if (variant === 'standalone') {
			return (
				<div className={cn('mb-1.5 flex min-h-6 items-center justify-end', className)}>
					{button}
				</div>
			)
		}

		return button
	}
)

TableResetWidthsButton.displayName = 'TableResetWidthsButton'
