import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const DeviceFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2">
			{/* Info */}
			<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
				<div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
			</div>
			{/* Clasify */}
			<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
				<div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
			</div>
		</div>
	</div>
)
