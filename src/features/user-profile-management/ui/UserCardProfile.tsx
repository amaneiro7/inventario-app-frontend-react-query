import { memo } from 'react'
import { cn } from '@/shared/lib/utils'

export const UserCardProfile = memo(
	({
		children,
		className,
		...props
	}: React.PropsWithChildren<
		React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>
	>) => (
		<div
			className={cn(
				'border-border/60 grid grid-cols-1 items-center gap-1.5 border-b py-2.5 last:border-b-0 sm:grid-cols-[190px_minmax(0,1fr)] sm:gap-4',
				className
			)}
			{...props}
		>
			{children}
		</div>
	)
)
