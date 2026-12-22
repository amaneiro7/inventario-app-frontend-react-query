import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const ShipmentFormSkeletonLayout = () => (
	<div className="grid w-full gap-4 md:grid-cols-2">
		{Array.from({ length: 10 }).map((_, index) => (
			<InputSkeleton key={index} withHelpTooltip />
		))}
		<div className="grid gap-4 md:col-span-2 md:grid-cols-2">
			<InputSkeleton />
			<div className="space-y-2">
				<div className="h-10 animate-pulse rounded bg-slate-300 dark:bg-slate-700" />
				<InputSkeleton />
			</div>
		</div>
	</div>
)
