import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const SoftwareProfileFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-5">
		<div className="grid gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<div className="bg-muted h-10 animate-pulse rounded" />
		</div>
		<div className="bg-muted h-16 animate-pulse rounded" />
		<div className="grid gap-4 md:grid-cols-2">
			<div className="bg-muted h-28 animate-pulse rounded-lg" />
			<div className="bg-muted h-28 animate-pulse rounded-lg" />
		</div>
		<div className="bg-muted h-40 animate-pulse rounded-lg" />
	</div>
)
