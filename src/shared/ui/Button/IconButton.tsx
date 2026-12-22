import { forwardRef, memo } from 'react'
import { Color } from './styles'
import { cn } from '@/shared/lib/utils'

const IconButtonSizes = {
	sm: 'h-7 w-7',
	md: 'h-9 w-9',
	lg: 'h-11 w-11'
} as const

export interface IconButtonProps
	extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
	label: string
	icon: React.ReactNode
	color?: keyof typeof Color
	size?: keyof typeof IconButtonSizes
	hoverTranslation?: boolean
}

export const IconButton = memo(
	forwardRef<HTMLButtonElement, IconButtonProps>(
		(
			{
				label,
				icon,
				color = 'ghost',
				size = 'md',
				hoverTranslation = false,
				type = 'button',
				className,
				...props
			},
			ref
		) => {
			return (
				<button
					ref={ref}
					type={type}
					aria-label={label}
					title={label}
					className={cn(
						'focus-visible:ring-ring inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900',
						Color[color],
						IconButtonSizes[size],
						hoverTranslation &&
							'transition-all hover:-translate-y-0.5 hover:shadow-sm disabled:translate-y-0',
						className
					)}
					{...props}
				>
					<span aria-hidden="true" className="inline-flex items-center justify-center">
						{icon}
					</span>
				</button>
			)
		}
	)
)

IconButton.displayName = 'IconButton'
