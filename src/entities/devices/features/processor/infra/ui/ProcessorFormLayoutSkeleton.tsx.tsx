import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const ProcessorFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<InputSkeleton withHelpTooltip />
		<InputSkeleton withHelpTooltip />
		<div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_1fr_auto]">
			<InputSkeleton />
			<InputSkeleton />
			<div className="flex w-36 flex-row items-center gap-2">
				<div className="border-border h-5 w-5 rounded border bg-slate-200 dark:bg-slate-700/80" />
				<div className="h-5 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
			</div>
		</div>
	</div>
)
