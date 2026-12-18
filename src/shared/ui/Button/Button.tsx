import { memo } from 'react'
import { Color, Size, ButtonSize } from './styles'
import { cn } from '@/shared/lib/utils'

interface Props
	extends React.DetailedHTMLProps<
		React.ButtonHTMLAttributes<HTMLButtonElement>,
		HTMLButtonElement
	> {
	text: string
	srOnly?: boolean
	color: keyof typeof Color
	size: keyof typeof Size
	buttonSize: keyof typeof ButtonSize
	className?: string
	hoverTranslation?: boolean
	icon?: React.JSX.Element | null
}

const hoverStyle = 'hover:shadow-sm disabled:translate-y-0 hover:-translate-y-0.5 transition-all'

function Button({
	text,
	hoverTranslation,
	icon,
	className,
	buttonSize,
	size,
	color,
	srOnly = false,
	...props
}: Props) {
	return (
		<button
			className={cn(
				'focus-visible:ring-azul-500 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border font-medium shadow-xs transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900',
				{
					[`${Color[color]}`]: color,
					[`${ButtonSize[buttonSize]}`]: buttonSize,
					[`${Size[size]}`]: size,
					[hoverStyle]: hoverTranslation
				},
				className
			)}
			aria-label={`${text}`}
			title={`${text}`}
			{...props}
		>
			{icon}
			<span className={cn(srOnly && 'sr-only')}>{text}</span>
		</button>
	)
}

export default memo(Button)
