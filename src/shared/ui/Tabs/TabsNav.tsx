import React, { memo } from 'react'
import { Loader2 } from 'lucide-react'
import Typography from '@/shared/ui/Typography'
import { useTabNav } from '../../lib/hooks/useTabNav'
import { cn } from '@/shared/lib/utils'
import { type TabNav } from './TabNav'
interface TabsNavProps<T>
	extends React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement> {
	children?: React.ReactElement<T> | React.ReactElement<T>[]
	actions?: React.ReactNode
	pageSize?: number
	pageNumber?: number
	defaultPageSize?: number
	isLoading?: boolean
	isFetching?: boolean
	total?: number
	className?: string
	tabsClassName?: string
}
export const TabsNav = memo(function <T extends typeof TabNav>({
	children,
	actions,
	pageSize,
	pageNumber,
	total,
	isLoading,
	isFetching,
	defaultPageSize,
	className,
	tabsClassName,
	...props
}: TabsNavProps<T>) {
	const { getPaginationRange } = useTabNav({ defaultPageSize, pageNumber, pageSize, total })

	return (
		<div
			className={cn('flex min-h-7 flex-wrap items-center justify-between gap-2', className)}
			{...props}
		>
			<div className={cn('flex flex-wrap items-center', tabsClassName)} role="tablist">
				{children}
			</div>
			<div className="flex flex-wrap items-center gap-2 sm:justify-end">
				{actions}
				{isLoading && (
					<div
						className="animate-pulse-medium h-3 w-36 rounded-xl bg-gray-300 sm:mr-2 sm:w-48 dark:bg-slate-700"
						aria-label="Cargando resultados..."
					/>
				)}
				{isFetching && !isLoading && (
					<output
						aria-live="polite"
						className="bg-azul/10 text-azul dark:bg-azul-400/15 dark:text-azul-300 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
					>
						<Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
						Actualizando...
					</output>
				)}
				{total !== undefined && (
					<Typography
						variant="span"
						color="azul"
						className="dark:text-azul-300 text-xs font-medium text-shadow-xs sm:mr-2"
					>
						{`Mostrando ${getPaginationRange.start}-${getPaginationRange.end} de ${total} resultados`}
					</Typography>
				)}
			</div>
		</div>
	)
})

TabsNav.displayName = 'TabsNav'
