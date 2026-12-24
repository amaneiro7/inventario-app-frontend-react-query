import { memo } from 'react'
import { cn } from '@/shared/lib/utils'

export const FilterSection = memo(
	({
		children,
		className,
		...props
	}: React.PropsWithChildren<React.JSX.IntrinsicElements['search']>) => {
		return (
			<search className="@container w-full min-w-0" {...props}>
				<form
					className={cn(
						'@t-sm:grid-cols-2 @t-md:grid-cols-3 @t-lg:grid-cols-4 @t-1xl:grid-cols-5 relative grid w-full grid-cols-1 gap-4',
						className
					)}
				>
					{children}
				</form>
			</search>
		)
	}
)

FilterSection.displayName = 'FilterSection'
