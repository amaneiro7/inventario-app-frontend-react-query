import { cn } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/skeletons/Skeleton'

export const TableSkeleton = ({
	withTab = false,
	howManyTabs = 4,
	rows = 10
}: {
	withTab?: boolean
	howManyTabs?: number
	rows?: number
}) => {
	return (
		<div className="@container flex w-full min-w-0 flex-col justify-center">
			{/* Barra superior equivalente a TabsNav */}
			<div
				className={cn(
					'mb-2 flex min-h-7 w-full flex-wrap items-center gap-2',
					withTab ? 'justify-between' : 'justify-end'
				)}
			>
				{withTab && (
					<div className="flex flex-wrap items-center gap-1" aria-hidden="true">
						<div className="bg-azul dark:border-border dark:bg-slate-800 flex h-7 animate-pulse items-center justify-center rounded-t-md border-t border-l border-slate-500 px-4 text-center text-transparent last:border-r">
							Todos
						</div>
						{howManyTabs > 0 &&
							Array.from({ length: howManyTabs - 1 }).map((_, index) => (
								<div
									key={index}
									className="dark:border-border flex h-7 w-24 animate-pulse items-center justify-center rounded-t-md border-slate-500 px-4 text-center text-transparent odd:bg-slate-300 even:bg-slate-300/70 dark:odd:bg-slate-700/80 dark:even:bg-slate-700/50"
								/>
							))}
						{howManyTabs === 0 && (
							<div className="dark:border-border flex h-7 w-24 animate-pulse items-center justify-center rounded-t-md border-t border-l border-slate-500 bg-slate-300 px-4 text-center last:border-r dark:bg-slate-700/80" />
						)}
					</div>
				)}
				<div className="flex flex-wrap items-center gap-2">
					<Skeleton className="h-7 w-20 rounded-md" />
					<Skeleton className="h-7 w-24 rounded-md" />
					<div
						className="animate-pulse-medium mr-1 h-3 w-44 rounded-xl bg-slate-300 dark:bg-slate-700"
						aria-label="Cargando resultados..."
					/>
				</div>
			</div>

			{/* Contenedor de tabla equivalente a Table + TableHeader + TableCell (h-8 min-h-8) */}
			<div className="border-border bg-card w-full overflow-hidden rounded-lg border">
				{/* Table Header */}
				<div className="bg-azul @t-sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_48px] @t-lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_48px] grid h-10 w-full grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_48px] items-center gap-3 px-3 dark:bg-slate-800">
					<Skeleton className="h-3.5 w-3/4 bg-white/30 dark:bg-slate-600" />
					<Skeleton className="h-3.5 w-2/3 bg-white/30 dark:bg-slate-600" />
					<Skeleton className="@t-sm:block hidden h-3.5 w-2/3 bg-white/30 dark:bg-slate-600" />
					<Skeleton className="@t-lg:block hidden h-3.5 w-2/3 bg-white/30 dark:bg-slate-600" />
					<Skeleton className="@t-lg:block hidden h-3.5 w-3/4 bg-white/30 dark:bg-slate-600" />
					<span className="sr-only">Acciones</span>
				</div>
				{/* Table Body */}
				<div className="divide-border/60 divide-y">
					{Array.from({ length: rows }).map((_, index) => (
						<div
							key={index}
							className="@t-sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_48px] @t-lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_48px] grid h-8 min-h-8 w-full grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_48px] items-center gap-3 px-3 odd:bg-slate-100/80 even:bg-white dark:odd:bg-slate-900/60 dark:even:bg-slate-900/30"
						>
							<Skeleton className="h-3.5 w-4/5" />
							<Skeleton className="h-3.5 w-3/4" />
							<Skeleton className="@t-sm:block hidden h-3.5 w-3/5" />
							<Skeleton className="@t-lg:block hidden h-3.5 w-2/3" />
							<Skeleton className="@t-lg:block hidden h-3.5 w-4/5" />
							<Skeleton className="mx-auto h-4 w-4 rounded" />
						</div>
					))}
				</div>
			</div>

			{/* Footer equivalente a PaginationBar */}
			<div className="mt-3 flex flex-wrap items-center justify-between gap-2">
				<Skeleton className="h-8 w-36 rounded-md" />
				<div className="flex items-center gap-1.5">
					<Skeleton className="h-8 w-8 rounded-md" />
					<Skeleton className="h-8 w-8 rounded-md" />
					<Skeleton className="h-8 w-8 rounded-md" />
					<Skeleton className="h-8 w-8 rounded-md" />
				</div>
			</div>
		</div>
	)
}
