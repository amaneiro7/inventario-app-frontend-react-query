import { memo } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Color, Size, ButtonSize } from './styles'
import { cn } from '@/shared/lib/utils'

interface Props extends LinkProps {
	text: string
	className?: string
	state?: LinkProps['state']
	color: keyof typeof Color
	icon?: React.ReactElement
	size?: keyof typeof Size
	buttonSize: keyof typeof ButtonSize
	hoverTranslate?: boolean
}

const hoverStyle = 'hover:shadow-sm disabled:translate-y-0 hover:-translate-y-0.5 transition-all'

export const LinkAsButton = memo(
	({
		text,
		state,
		hoverTranslate,
		className,
		icon,
		to,
		color,
		size = 'content',
		buttonSize,
		replace = false, // Ahora es opcional y por defecto es false
		...props
	}: Props) => {
		return (
			<Link
				className={cn(
					'focus-visible:ring-azul-500 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border font-medium shadow-xs transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900',
					{
						[`${Color[color]}`]: color,
						[`${ButtonSize[buttonSize]}`]: buttonSize,
						[`${Size[size]}`]: size,
						[hoverStyle]: hoverTranslate
					},
					className
				)}
				aria-label={`${text}`}
				title={`${text}`}
				state={state} // Corregido el anidamiento del objeto
				to={to}
				replace={replace}
				{...props}
			>
				{icon}
				{text}
			</Link>
		)
	}
)

LinkAsButton.displayName = 'LinkAsButton'
