import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const LocationFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
		</div>
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
		</div>
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
		</div>
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
	</div>
)
