import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const AddComputerFeaturesSkeleton = () => (
	<div className="flex flex-col gap-4">
		<InputSkeleton withHelpTooltip />
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
		</div>
		<InputSkeleton withHelpTooltip />
		<div className="grid gap-4 md:grid-cols-2">
			<div className="grid grid-cols-2 gap-4">
				<InputSkeleton />
				<InputSkeleton />
				<InputSkeleton />
				<InputSkeleton />
			</div>
			<div className="grid grid-cols-2 gap-4">
				<InputSkeleton />
				<InputSkeleton />
			</div>
		</div>
		<div className="grid gap-4 md:grid-cols-3">
			<div className="md:col-span-2">
				<InputSkeleton withHelpTooltip />
			</div>
			<InputSkeleton />
		</div>
		<div className="grid gap-4 md:grid-cols-3">
			<div className="md:col-span-2">
				<InputSkeleton withHelpTooltip />
			</div>
			<InputSkeleton />
		</div>
	</div>
)
