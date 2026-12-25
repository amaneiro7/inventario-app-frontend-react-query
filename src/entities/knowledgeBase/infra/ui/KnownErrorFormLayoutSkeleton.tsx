import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const KnownErrorFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-5">
		<div className="grid gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton />
			<InputSkeleton />
			<InputSkeleton />
		</div>
		<div className="grid gap-4 md:grid-cols-2">
			<div className="bg-muted h-24 animate-pulse rounded" />
			<div className="bg-muted h-24 animate-pulse rounded" />
			<div className="bg-muted h-28 animate-pulse rounded" />
			<div className="bg-muted h-28 animate-pulse rounded" />
		</div>
		<div className="bg-muted h-28 animate-pulse rounded-lg" />
	</div>
)
