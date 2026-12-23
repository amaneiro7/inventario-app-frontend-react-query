import { ButtonSectionSkeleton } from '@/shared/ui/ButttonSection/ButtonSectionSkeleton'
import { PrimaryFilterSkeleton } from '@/widgets/tables/PrimaryFilterSkeleton'
import { TableSkeleton } from '@/widgets/tables/TableSkeleton'

export const ListWrapperSkeleton = () => {
	return (
		<div className="flex w-full flex-col gap-4">
			<div className="border-border/70 bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-xs">
				<div className="h-6 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<PrimaryFilterSkeleton inputQuantity={5} />
				<ButtonSectionSkeleton />
				<div className="border-border/50 mt-1 flex min-h-10 items-center border-t pt-2.5">
					<div className="h-6 w-52 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				</div>
			</div>
			<TableSkeleton />
		</div>
	)
}
