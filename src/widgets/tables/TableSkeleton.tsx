import { cn } from '@/shared/lib/utils'

export const TableSkeleton = ({
	withTab = false,
	howManyTabs = 4
}: {
	withTab?: boolean
	howManyTabs?: number
}) => {
	return (
		<div className="flex w-full flex-col justify-center">
			{/* Tab Skeleton */}
			<div
				className={cn(
					'flex min-h-7 w-full items-center',
					withTab ? 'justify-between' : 'justify-end'
				)}
			>
				{withTab && (
					<div className="flex items-center" aria-hidden="true">
						<div className="bg-azul dark:border-border dark:bg-slate-800 flex h-7 animate-pulse items-center justify-center rounded-t-md border-t border-l border-slate-500 p-4 px-4 text-center text-transparent last:border-r">
							Todos
						</div>
						{howManyTabs > 0 &&
							Array.from({ length: howManyTabs - 1 }).map((_, index) => (
								<div
									key={index}
									className="dark:border-border flex h-7 w-28 animate-pulse items-center justify-center rounded-t-md border-slate-500 p-4 px-4 text-center text-transparent odd:bg-slate-300 even:bg-slate-300/70 dark:odd:bg-slate-700/80 dark:even:bg-slate-700/50"
								/>
							))}
						{
							// Fallback for when there are no tabs
							howManyTabs === 0 && (
								<div className="dark:border-border flex h-7 w-28 animate-pulse items-center justify-center rounded-t-md border-t border-l border-slate-500 bg-slate-300 p-4 px-4 text-center last:border-r dark:bg-slate-700/80" />
							)
						}
					</div>
				)}
				<div
					className="animate-pulse-medium mr-2 h-3 w-52 rounded-xl bg-slate-300 dark:bg-slate-700"
					aria-label="Cargando resultados..."
				/>
			</div>
			{/* Table Header */}
			<div className="bg-azul dark:bg-slate-800 h-10 w-full animate-pulse rounded-e-lg" />
			{/* Table Body */}
			{Array.from({ length: 20 }).map((_, index) => (
				<div
					key={index}
					className={
						'h-10 w-full animate-pulse border-b border-slate-200 odd:bg-slate-300/90 even:bg-slate-300/50 dark:border-slate-800 dark:odd:bg-slate-800/80 dark:even:bg-slate-800/40'
					}
				/>
			))}
		</div>
	)
}
