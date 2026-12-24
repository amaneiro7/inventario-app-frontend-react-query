import { memo } from 'react'
import { cn } from '@/shared/lib/utils'

interface Props
	extends React.PropsWithChildren<
		React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>
	> {
	position?: Position
}

type Position = 'start' | 'center' | 'end'

export const DetailsBoxWrapper = memo(({ position, children, className, ...props }: Props) => {
	const classes = cn(
		'bg-card text-card-foreground border-border/70 flex w-full min-w-0 flex-col gap-3 rounded-2xl border p-4 shadow-xs',
		{
			[`items-${position}`]: position
		},
		className
	)
	return (
		<div className={classes} {...props}>
			{children}
		</div>
	)
})
