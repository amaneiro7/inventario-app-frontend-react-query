import { memo } from 'react'
import { cn } from '@/shared/lib/utils'
import Typography from '@/shared/ui/Typography'
import { type ColorType } from '@/shared/ui/Typography/types'

interface DetailsPanelCardProps extends React.DetailedHTMLProps<
	React.HTMLAttributes<HTMLOutputElement>,
	HTMLOutputElement
> {
	value: string
	color: ColorType
}
const darkValueClassByColor: Partial<Record<ColorType, string>> = {
	black: 'text-foreground',
	azul: 'dark:text-azul-300',
	verde: 'dark:text-emerald-400',
	rojo: 'dark:text-rose-400'
}

export const DetailsPanelCard = memo(
	({ value, color, className, id, title, ...props }: DetailsPanelCardProps) => {
		return (
			<output
				aria-labelledby={id}
				aria-atomic="true"
				className={cn(
					'border-border bg-card text-card-foreground flex min-h-min flex-col rounded-lg border p-3 shadow-sm',
					className
				)}
				{...props}
			>
				<p id={id} className="sr-only">
					{title}
				</p>
				<Typography
					variant="p"
					option="medium"
					weight="bold"
					color={color}
					className={darkValueClassByColor[color]}
				>
					{value}
				</Typography>
				<Typography variant="p" option="tiny" className="text-muted-foreground">
					{title}
				</Typography>
			</output>
		)
	}
)

DetailsPanelCard.displayName = 'DetailsPanelCard'
