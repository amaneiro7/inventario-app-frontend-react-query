import { memo } from 'react'
import { cn } from '@/shared/lib/utils'

type Props = React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>

export const Main = memo(
	({ children, className, id = 'main-content', ...props }: React.PropsWithChildren<Props>) => {
		return (
			<main
				id={id}
				tabIndex={-1}
				className={cn(
					'flex min-w-0 flex-1 flex-col px-4 pt-4 pb-8 focus:outline-none sm:px-6 md:px-8',
					className
				)}
				{...props}
			>
				{children}
			</main>
		)
	}
)

Main.displayName = 'Main'
