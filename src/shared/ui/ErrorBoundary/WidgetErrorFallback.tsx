import { memo } from 'react'
import { AlertTriangle } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import Typography from '@/shared/ui/Typography'
import Button from '../Button'

type FallbackVariant = 'default' | 'compact'

interface WidgetErrorFallbackProps {
	message?: string
	onReset: () => void
	variant?: FallbackVariant
}

export const WidgetErrorFallback = memo(
	({
		message = 'Ocurrió un error al cargar este módulo.',
		onReset,
		variant = 'default'
	}: WidgetErrorFallbackProps) => {
		const isCompact = variant === 'compact'

		const containerClasses = cn(
			'border-status-danger/40 bg-status-danger-soft text-status-danger flex w-full flex-col items-center justify-center rounded-lg border border-dashed text-center',
			isCompact ? 'space-y-2 p-4' : 'space-y-4 p-8'
		)

		const iconSize = isCompact ? 'h-8 w-8' : 'h-10 w-10'
		const titleVariant = isCompact ? 'p' : 'h5'
		const buttonSize = isCompact ? 'small' : 'large'

		return (
			<div className={containerClasses} role="alert">
				<AlertTriangle className={cn('text-status-danger', iconSize)} aria-hidden="true" />
				<Typography variant={titleVariant} weight="semibold" color="rojo">
					Algo salió mal
				</Typography>
				<Typography color="rojo" option={isCompact ? 'tiny' : 'small'}>
					{message}
				</Typography>
				<Button
					type="button"
					onClick={onReset}
					buttonSize={buttonSize}
					size="content"
					color="red"
					text="Reintentar"
				/>
			</div>
		)
	}
)

WidgetErrorFallback.displayName = 'WidgetErrorFallback'
