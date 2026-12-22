import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const AccessPolicyFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
			<div className="md:col-span-2">
				<InputSkeleton withHelpTooltip />
			</div>
		</div>
		<div className="grid gap-4 md:grid-cols-2">
			<InputSkeleton />
			<div className="space-y-2">
				<div className="h-10 animate-pulse rounded bg-slate-300 dark:bg-slate-700" />
				<InputSkeleton />
				<InputSkeleton />
			</div>
		</div>
	</div>
)
