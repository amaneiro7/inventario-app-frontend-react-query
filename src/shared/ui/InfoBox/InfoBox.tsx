import { cn } from '@/shared/lib/utils'

export function InfoBox({
	children,
	className,
	...props
}: React.PropsWithChildren<
	React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>
>) {
	return (
		<div
			className={cn(
				'border-border border-t-azul dark:border-t-azul-400 bg-card text-card-foreground w-fit max-w-lg rounded-lg border border-t-2 p-4 shadow-lg',
				className
			)}
			{...props}
		>
			<div className="flex flex-col gap-1">{children}</div>
		</div>
	)
}
