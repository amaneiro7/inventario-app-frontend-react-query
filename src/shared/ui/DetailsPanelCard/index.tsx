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
export const DetailsPanelCard = memo(
	({ value, color, className, id, title, ...props }: DetailsPanelCardProps) => {
		return (
			<output
				aria-labelledby={id}
				aria-atomic="true"
				className={cn(
					'flex min-h-min flex-col rounded-lg border bg-white p-3 shadow-sm',
					className
				)}
				{...props}
			>
				<p id={id} className="sr-only">
					{title}
				</p>
				<Typography variant="p" option="medium" weight="bold" color={color}>
					{value}
				</Typography>
				<Typography variant="p" option="tiny" color="gray-600">
					{title}
				</Typography>
			</output>
		)
	}
)

DetailsPanelCard.displayName = 'DetailsPanelCard'
