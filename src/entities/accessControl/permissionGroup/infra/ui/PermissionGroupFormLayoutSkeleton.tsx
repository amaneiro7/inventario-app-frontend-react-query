import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const PermissionGroupFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
		<div className="grid gap-4 md:grid-cols-2">
			<InputSkeleton />
			<div className="space-y-2">
				<div className="h-10 animate-pulse rounded bg-slate-300 dark:bg-slate-700" />
				<InputSkeleton />
			</div>
		</div>
	</div>
)
