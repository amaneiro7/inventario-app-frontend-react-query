import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const ManualFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-5">
		<div className="grid gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton />
			<InputSkeleton />
			<InputSkeleton />
			<InputSkeleton />
			<InputSkeleton />
		</div>
		<div className="bg-muted h-20 animate-pulse rounded" />
		<div className="bg-muted h-44 animate-pulse rounded" />
		<div className="bg-muted h-28 animate-pulse rounded-lg" />
	</div>
)
