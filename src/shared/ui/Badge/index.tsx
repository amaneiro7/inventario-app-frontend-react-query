import { forwardRef, memo } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib/utils'
import { CloseIcon } from '@/shared/ui/icon/CloseIcon'

export const badgeVariants = cva(
	'focus-visible:ring-ring inline-flex w-fit items-center gap-1.5 rounded-full border font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
	{
		variants: {
			variant: {
				default: 'border-transparent bg-naranja text-white',
				secondary: 'border-transparent bg-azul text-white dark:bg-azul-700',
				destructive: 'border-transparent bg-status-danger text-status-danger-foreground',
				outline: 'border-border bg-transparent text-foreground',
				neutral: 'border-border bg-muted text-muted-foreground',
				success: 'border-transparent bg-status-success text-status-success-foreground',
				warning: 'border-transparent bg-status-warning text-status-warning-foreground',
				danger: 'border-transparent bg-status-danger text-status-danger-foreground',
				info: 'border-transparent bg-status-info text-status-info-foreground',
				'success-soft': 'border-status-success/30 bg-status-success-soft text-status-success',
				'warning-soft':
					'border-status-warning/35 bg-status-warning-soft text-amber-900 dark:text-amber-200',
				'danger-soft': 'border-status-danger/30 bg-status-danger-soft text-status-danger',
				'info-soft': 'border-status-info/30 bg-status-info-soft text-status-info',
				naranja: 'border-transparent bg-naranja text-white',
				azul: 'border-transparent bg-azul text-white dark:bg-azul-700',
				verde: 'border-transparent bg-verde text-white',
				rojo: 'border-transparent bg-rojo text-white',
				amarillo: 'border-transparent bg-amarillo text-slate-950 font-semibold',
				pink: 'border-transparent bg-pink-600 text-white',
				purple: 'border-transparent bg-purple-600 text-white',
				sky: 'border-transparent bg-sky-600 text-white'
			},
			size: {
				sm: 'px-2 py-0.5 text-[11px] leading-4',
				md: 'px-2.5 py-0.5 text-xs leading-4',
				lg: 'px-3 py-1 text-sm leading-5'
			}
		},
		defaultVariants: {
			variant: 'default',
			size: 'md'
		}
	}
)

export interface BadgeProps
	extends React.HTMLAttributes<HTMLSpanElement>,
		VariantProps<typeof badgeVariants> {
	icon?: React.ReactNode
	onRemove?: () => void
	removeLabel?: string
}

export const Badge = memo(
	forwardRef<HTMLSpanElement, BadgeProps>(
		({ className, variant, size, icon, onRemove, removeLabel, children, ...props }, ref) => {
			const fallbackLabel =
				typeof children === 'string' || typeof children === 'number'
					? `Eliminar ${children}`
					: 'Eliminar etiqueta'

			return (
				<span ref={ref} className={cn(badgeVariants({ variant, size }), className)} {...props}>
					{icon && (
						<span aria-hidden="true" className="inline-flex shrink-0 items-center">
							{icon}
						</span>
					)}
					<span>{children}</span>
					{onRemove && (
						<button
							type="button"
							onClick={onRemove}
							aria-label={removeLabel ?? fallbackLabel}
							className="-mr-1 inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-75 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:outline-none"
						>
							<CloseIcon className="h-3 w-3" />
						</button>
					)}
				</span>
			)
		}
	)
)

Badge.displayName = 'Badge'
