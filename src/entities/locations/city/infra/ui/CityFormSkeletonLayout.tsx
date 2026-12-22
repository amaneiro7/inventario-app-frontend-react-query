import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const CityFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
	</div>
)
