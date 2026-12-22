import { cn } from '@/shared/lib/utils'

export const CardButton = ({
	children,
	type = 'button',
	className,
	...props
}: React.PropsWithChildren<
	React.DetailedHTMLProps<React.ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>
>) => {
	return (
		<button
			type={type}
			className={cn(
				'ring-offset-background focus-visible:ring-ring border-input bg-background hover:bg-accent hover:text-accent-foreground inline-flex h-auto cursor-pointer flex-col items-center justify-center gap-2 space-y-2 rounded-md border px-2 py-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
				className
			)}
			{...props}
		>
			{children}
		</button>
	)
}
