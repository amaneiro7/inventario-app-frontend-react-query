import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

const ModelFormSkeletonLayout = () => (
	<div className="flex w-full flex-col gap-4">
		<div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2">
			<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
				<div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
				<InputSkeleton withHelpTooltip />
			</div>
			<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
				<div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				<InputSkeleton withHelpTooltip />
				<div className="flex flex-row items-center gap-2">
					<div className="border-border h-5 w-5 rounded border bg-slate-200 dark:bg-slate-700/80" />
					<div className="h-5 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				</div>
			</div>
		</div>
	</div>
)

const ComputerFeaturesSkeleton = () => (
	<div className="flex flex-col gap-4">
		<div className="grid gap-4 md:grid-cols-2">
			<InputSkeleton withHelpTooltip />
			<InputSkeleton withHelpTooltip />
		</div>
		<div className="grid grid-flow-row gap-4 md:grid-cols-3">
			{Array.from({ length: 5 }).map((_, index) => (
				<div key={index} className="flex h-8 flex-row items-center gap-2">
					<div className="border-border h-5 w-5 rounded border bg-slate-200 dark:bg-slate-700/80" />
					<div className="h-5 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				</div>
			))}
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

const KeyboardFeaturesSkeleton = () => (
	<div className="flex w-full items-center gap-4">
		<InputSkeleton withHelpTooltip />
		<div className="flex h-8 w-60 flex-row items-center gap-2">
			<div className="border-border h-5 w-5 rounded border bg-slate-200 dark:bg-slate-700/80" />
			<div className="h-5 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
		</div>
	</div>
)

const PrinterFeaturesSkeleton = () => <InputSkeleton withHelpTooltip />

const ScreensFeaturesSkeleton = () => (
	<div className="grid gap-4 md:grid-cols-2">
		<InputSkeleton withHelpTooltip />
		<div className="grid grid-flow-row gap-4 md:grid-cols-2">
			{Array.from({ length: 3 }).map((_, index) => (
				<div key={index} className="flex h-8 w-60 flex-row items-center gap-2">
					<div className="border-border h-5 w-5 rounded border bg-slate-200 dark:bg-slate-700/80" />
					<div className="h-5 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700/80" />
				</div>
			))}
		</div>
	</div>
)

const SKELETONS = {
	computer: <ComputerFeaturesSkeleton />,
	keyboard: <KeyboardFeaturesSkeleton />,
	printer: <PrinterFeaturesSkeleton />,
	screens: <ScreensFeaturesSkeleton />,
	form: <ModelFormSkeletonLayout />
}

interface ModelSkeletonProps {
	type: keyof typeof SKELETONS
}

export const ModelSkeleton = ({ type }: ModelSkeletonProps) => {
	return SKELETONS[type]
}
