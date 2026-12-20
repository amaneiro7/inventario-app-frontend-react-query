import {
	type ColorType,
	type ParagraphOption,
	type BackgroundType,
	type AlignType
} from '../Typography/types'
import Typography from '../Typography'

interface TagProps {
	icon?: React.JSX.Element
	option?: ParagraphOption
	iconText?: string | number
	color?: ColorType
	backgroundColor?: BackgroundType
	align?: AlignType
	className?: string
}

export function Tag({
	icon,
	color,
	iconText,
	option,
	align = 'left',
	backgroundColor,
	children,
	className
}: React.PropsWithChildren<TagProps>) {
	const isYellowWithWhiteText = backgroundColor === 'amarillo' && color === 'white'

	return (
		<Typography
			color={isYellowWithWhiteText ? undefined : color}
			option={option}
			variant="span"
			align={align}
			className={`inline-flex w-fit items-center gap-1 rounded-2xl px-2.5 py-0.5 ${isYellowWithWhiteText ? 'font-semibold text-slate-950' : ''} ${className ?? ''}`.trim()}
			background={backgroundColor}
		>
			{icon && (
				<span aria-hidden="true" className="inline-flex shrink-0 items-center">
					{icon}
				</span>
			)}
			{iconText ?? children}
		</Typography>
	)
}
