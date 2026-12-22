import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const AddHardDriveFeaturesSkeleton = () => (
	<div className="grid gap-4 md:grid-cols-3">
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
	</div>
)
