import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const OperatingSystemFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
		</div>
	</div>
)
