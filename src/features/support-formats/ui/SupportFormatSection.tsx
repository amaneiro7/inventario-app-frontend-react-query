import { type ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface SupportFormatSectionProps {
	title?: string
	children: ReactNode
	className?: string
}

export function SupportFormatSection({ title, children, className }: SupportFormatSectionProps) {
	return (
		<section
			className={cn(
				'border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5',
				className
			)}
		>
			{title && (
				<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
					{title}
				</h2>
			)}
			{children}
		</section>
	)
}
