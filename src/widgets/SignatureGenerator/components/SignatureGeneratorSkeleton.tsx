export const SignatureGeneratorSkeleton = () => (
	<div className="@container w-full min-w-0">
		<div className="grid grid-cols-1 items-start gap-5 @[1060px]:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
			<div className="border-border bg-card flex w-full min-w-0 flex-col gap-3 rounded-2xl border p-4 shadow-xs">
				<div className="bg-muted h-7 w-1/3 animate-pulse rounded" />
				<div className="bg-muted h-4 w-2/3 animate-pulse rounded" />
				<div className="bg-muted mt-1 h-5 w-1/3 animate-pulse rounded" />
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div className="bg-muted h-10 animate-pulse rounded" />
					<div className="bg-muted h-10 animate-pulse rounded" />
				</div>
				<div className="bg-muted h-12 animate-pulse rounded-lg" />
				<div className="bg-muted h-10 animate-pulse rounded" />
				<div className="bg-muted h-10 animate-pulse rounded" />
				<div className="bg-muted h-10 animate-pulse rounded" />
				<div className="bg-muted mt-1 h-5 w-1/3 animate-pulse rounded" />
				<div className="bg-muted h-10 animate-pulse rounded" />
				<div className="bg-muted h-10 animate-pulse rounded" />
				<div className="bg-muted h-10 animate-pulse rounded" />
			</div>
			<div className="flex min-w-0 flex-col gap-5">
				<div className="border-border bg-card flex w-full min-w-0 flex-col gap-3 rounded-2xl border p-4 shadow-xs">
					<div className="flex items-center justify-between gap-2">
						<div className="bg-muted h-7 w-1/3 animate-pulse rounded" />
						<div className="bg-muted h-5 w-28 animate-pulse rounded-full" />
					</div>
					<div className="border-border/60 bg-muted/40 flex w-full justify-center overflow-hidden rounded-xl border p-3 sm:p-4">
						<div className="bg-muted min-h-48 w-full max-w-lg animate-pulse rounded-full" />
					</div>
				</div>
				<div className="border-border bg-card flex w-full min-w-0 flex-col gap-3 rounded-2xl border p-4 shadow-xs">
					<div className="bg-muted h-7 w-1/3 animate-pulse rounded" />
					<div className="bg-muted h-11 animate-pulse rounded-lg" />
					<div className="bg-muted/70 h-28 animate-pulse rounded-lg" />
				</div>
			</div>
		</div>
	</div>
)
