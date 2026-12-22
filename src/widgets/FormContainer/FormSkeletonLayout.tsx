import { cn } from '@/shared/lib/utils'
import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const FormSkeletonLayout = ({
	children,
	border
}: React.PropsWithChildren<{ border?: boolean }>) => (
	<>
		{/* Search Input */}
		<div className="border-border/70 bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-xs">
			<div className="flex flex-row items-center gap-2">
				<div className="h-5 w-80 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<div className="h-6 w-36 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
			</div>
			<div className="flex w-full flex-col items-center justify-between gap-3 md:flex-row">
				<div className="w-full max-w-md">
					<InputSkeleton />
				</div>
				<div className="h-10 w-36 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/80" />
			</div>
		</div>
		{/* Inputs */}
		<div
			aria-label="DetailsBoxWrapper"
			className="border-border/70 bg-card flex w-full flex-col items-center gap-3 rounded-2xl border p-4 shadow-xs"
		>
			<div
				aria-label="form"
				className={cn(
					'bg-card flex w-full justify-center',
					border && 'border-border flex flex-col gap-4 rounded-lg border p-8 pt-4'
				)}
			>
				<div className="relative grid min-h-64 w-full gap-5">
					{children ? children : <Default />}
					{/* Buttons */}
					<div className="mt-8 flex flex-col justify-end gap-5 justify-self-end md:w-1/3 md:flex-row">
						<div className="h-11 w-32 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/80" />
						<div className="h-11 w-32 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/80" />
						<div className="h-11 w-32 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/80" />
					</div>
				</div>
			</div>
		</div>
		{/* Steps */}
		<div className="border-border/70 bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-xs">
			<div className="h-5 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
			<div className="flex flex-row items-center gap-2">
				<div className="h-6 w-6 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
				<div className="h-5 w-2/5 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<div className="h-6 w-36 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
			</div>
			<div className="flex flex-row items-center gap-2">
				<div className="h-6 w-6 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
				<div className="h-5 w-4/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<div className="h-6 w-36 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
			</div>
			<div className="flex flex-row items-center gap-2">
				<div className="h-6 w-6 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
				<div className="h-5 w-2/5 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<div className="h-6 w-36 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700/80" />
			</div>
		</div>
	</>
)

function Default() {
	return (
		<div className="flex w-full flex-col gap-4">
			<div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2">
				<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
					<div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
					<InputSkeleton withHelpTooltip />
					<InputSkeleton withHelpTooltip />
					<InputSkeleton withHelpTooltip />
					<InputSkeleton withHelpTooltip />
					<InputSkeleton withHelpTooltip />
					<InputSkeleton withHelpTooltip />
				</div>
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
}
