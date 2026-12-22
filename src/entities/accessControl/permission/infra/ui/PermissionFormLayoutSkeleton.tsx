import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const PermissionFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<InputSkeleton withHelpTooltip />
	</div>
)
