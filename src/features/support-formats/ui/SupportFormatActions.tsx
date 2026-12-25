import { cn } from '@/shared/lib/utils'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'

interface SupportFormatActionsProps {
	onReset: () => void
	onPrint: () => void
	className?: string
}

export function SupportFormatActions({ onReset, onPrint, className }: SupportFormatActionsProps) {
	return (
		<div className={cn('flex flex-wrap gap-2', className)}>
			<Button
				type="button"
				text="Limpiar"
				color="outline"
				size="content"
				buttonSize="medium"
				onClick={onReset}
				icon={<Icon name="rotateCcw" className="h-3.5 w-3.5" aria-hidden="true" />}
			/>
			<Button
				type="button"
				text="Imprimir / Guardar PDF"
				color="primary"
				size="content"
				buttonSize="medium"
				onClick={onPrint}
				icon={<Icon name="printer" className="h-4 w-4" aria-hidden="true" />}
			/>
		</div>
	)
}
