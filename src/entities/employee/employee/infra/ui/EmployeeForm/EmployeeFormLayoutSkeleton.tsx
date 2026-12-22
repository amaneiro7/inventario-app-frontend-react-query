import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const EmployeeFormSkeletonLayout = () => (
	<div className="flex flex-col gap-4">
		<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
			{/* Main Info */}
			<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
				<div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				{/* checkbox */}
				<div className="flex w-3/5 flex-row items-center gap-2">
					<div className="border-border h-5 w-5 rounded border bg-slate-200 dark:bg-slate-700/80" />
					<div className="h-5 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				</div>
				<div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<div className="grid gap-4 md:grid-cols-2">
					<InputSkeleton withHelpTooltip />
					<InputSkeleton withHelpTooltip />
				</div>
				<InputSkeleton withHelpTooltip />
				<div className="grid gap-4 md:grid-cols-2">
					<InputSkeleton withHelpTooltip />
					<InputSkeleton withHelpTooltip />
				</div>
			</div>

			{/* Organization & Contact */}
			<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
				<div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<div className="flex flex-row justify-between">
					<div className="h-5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
					<div className="h-5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				</div>
				<div className="grid grid-cols-[1fr_auto] items-start gap-2">
					<InputSkeleton />
					<div className="h-10 w-10 animate-pulse rounded-full bg-slate-300 dark:bg-slate-700" />
				</div>
				<div className="flex flex-row justify-between">
					<div className="h-5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
					<div className="h-5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				</div>
				<div className="grid grid-cols-[1fr_auto] items-start gap-2">
					<InputSkeleton />
					<div className="h-10 w-10 animate-pulse rounded-full bg-slate-300 dark:bg-slate-700" />
				</div>
			</div>
		</div>
	</div>
)
