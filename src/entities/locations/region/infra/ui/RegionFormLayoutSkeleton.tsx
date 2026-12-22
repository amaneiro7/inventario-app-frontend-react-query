import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const RegionFormLayoutSkeleton = () => (
	<div className="border-border/70 bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-xs">
		<div className="flex flex-row items-center gap-2">
			<div className="h-5 w-80 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
			<div className="h-6 w-36 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
		</div>
		<div className="w-full max-w-md">
			<InputSkeleton />
		</div>
	</div>
)
