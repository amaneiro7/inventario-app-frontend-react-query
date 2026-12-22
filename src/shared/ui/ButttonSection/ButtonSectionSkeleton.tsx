export const ButtonSectionSkeleton = ({
	hasDownloadButton = true,
	hasAddButton = true,
	hasClearButton = true,
	hasFilterButton = true
}: {
	hasDownloadButton?: boolean
	hasFilterButton?: boolean
	hasAddButton?: boolean
	hasClearButton?: boolean
}) => {
	return (
		<div className="border-border/60 mt-3 flex w-full flex-wrap items-center justify-start gap-2 border-t pt-3">
			{hasDownloadButton && (
				<div
					className="h-10 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/80"
					style={{ width: '116px' }}
				/>
			)}
			{hasAddButton && (
				<div
					className="h-10 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/80"
					style={{ width: '91px' }}
				/>
			)}
			{hasClearButton && (
				<div
					className="h-10 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/80"
					style={{ width: '88px' }}
				/>
			)}
			{hasFilterButton && (
				<div
					className="h-10 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/80"
					style={{ width: '96px' }}
				/>
			)}
		</div>
	)
}
